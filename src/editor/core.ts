import {
  ActiveSelection,
  Canvas,
  Circle,
  Ellipse,
  FabricImage,
  FabricObject,
  Gradient,
  Group,
  InteractiveFabricObject,
  Line,
  Path,
  PencilBrush,
  Point,
  Rect,
  Shadow,
  StaticCanvas,
  Textbox,
  Triangle,
  config,
  filters,
  loadSVGFromString,
  util,
} from 'fabric';
import { ensureFont, type GradientDef, type LineDef, type ShapeDef } from './library';
import { getDesign, putDesign, type PageJson, type SavedDesign } from './store';

// ───────────────────────── Fabric set-up ─────────────────────────
export interface ImageAdjust {
  preset: string;
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
}

declare module 'fabric' {
  interface FabricObject {
    id?: string;
    name?: string;
    isBg?: boolean;
    locked?: boolean;
    assetId?: string;
    adj?: ImageAdjust;
    round?: number;
  }
  interface SerializedObjectProps {
    id?: string;
    name?: string;
    isBg?: boolean;
    locked?: boolean;
    assetId?: string;
    adj?: ImageAdjust;
    round?: number;
  }
}

FabricObject.customProperties = ['id', 'name', 'isBg', 'locked', 'assetId', 'adj', 'round'];
config.textureSize = 4096;

Object.assign(InteractiveFabricObject.ownDefaults, {
  transparentCorners: false,
  cornerColor: '#FFF3E6',
  cornerStrokeColor: '#9C7A4E',
  borderColor: '#CDAA7D',
  cornerStyle: 'circle',
  cornerSize: 11,
  touchCornerSize: 30,
  borderScaleFactor: 1.5,
  snapAngle: 15,
  snapThreshold: 6,
});

export { ActiveSelection, FabricImage, FabricObject, Gradient, Group, Textbox, Rect };

const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export type Fill = string | Gradient<'linear'>;

export function makeGradient(def: Pick<GradientDef, 'stops' | 'angle'>): Gradient<'linear'> {
  const a = (def.angle * Math.PI) / 180;
  const dx = Math.sin(a) / 2;
  const dy = -Math.cos(a) / 2;
  return new Gradient({
    type: 'linear',
    gradientUnits: 'percentage',
    coords: { x1: 0.5 - dx, y1: 0.5 - dy, x2: 0.5 + dx, y2: 0.5 + dy },
    colorStops: def.stops.map((color, i) => ({ offset: i / (def.stops.length - 1), color })),
  });
}

/** CSS preview of any fill value. */
export function fillCss(fill: unknown): string {
  if (!fill) return 'transparent';
  if (typeof fill === 'string') return fill;
  const g = fill as { colorStops?: { offset: number; color: string }[]; coords?: Record<string, number> };
  if (!g.colorStops) return 'transparent';
  const c = g.coords ?? {};
  const angle = (Math.atan2((c.x2 ?? 1) - (c.x1 ?? 0), -((c.y2 ?? 1) - (c.y1 ?? 0))) * 180) / Math.PI;
  const stops = [...g.colorStops].sort((a, b) => a.offset - b.offset).map((s) => `${s.color} ${Math.round(s.offset * 100)}%`);
  return `linear-gradient(${Math.round(angle)}deg, ${stops.join(', ')})`;
}

export const FILTER_PRESETS: { id: string; name: string; make: () => unknown[] }[] = [
  { id: 'none', name: 'Original', make: () => [] },
  { id: 'vivid', name: 'Vivid', make: () => [new filters.Saturation({ saturation: 0.45 }), new filters.Contrast({ contrast: 0.12 })] },
  { id: 'warm', name: 'Warm', make: () => [new filters.ColorMatrix({ matrix: [1.1, 0, 0, 0, 0.02, 0, 1, 0, 0, 0, 0, 0, 0.88, 0, 0, 0, 0, 0, 1, 0] })] },
  { id: 'cool', name: 'Cool', make: () => [new filters.ColorMatrix({ matrix: [0.9, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1.12, 0, 0.02, 0, 0, 0, 1, 0] })] },
  { id: 'fade', name: 'Fade', make: () => [new filters.Contrast({ contrast: -0.2 }), new filters.Brightness({ brightness: 0.08 }), new filters.Saturation({ saturation: -0.25 })] },
  { id: 'mono', name: 'Mono', make: () => [new filters.Grayscale()] },
  { id: 'noir', name: 'Noir', make: () => [new filters.Grayscale(), new filters.Contrast({ contrast: 0.35 })] },
  { id: 'sepia', name: 'Sepia', make: () => [new filters.Sepia()] },
  { id: 'vintage', name: 'Vintage', make: () => [new filters.Vintage()] },
  { id: 'kodak', name: 'Chrome', make: () => [new filters.Kodachrome()] },
  { id: 'polaroid', name: 'Polaroid', make: () => [new filters.Polaroid()] },
  { id: 'invert', name: 'Invert', make: () => [new filters.Invert()] },
];

export const NO_ADJUST: ImageAdjust = { preset: 'none', brightness: 0, contrast: 0, saturation: 0, blur: 0 };

function buildFilters(a: ImageAdjust) {
  const out = [...(FILTER_PRESETS.find((p) => p.id === a.preset)?.make() ?? [])];
  if (a.brightness) out.push(new filters.Brightness({ brightness: a.brightness }));
  if (a.contrast) out.push(new filters.Contrast({ contrast: a.contrast }));
  if (a.saturation) out.push(new filters.Saturation({ saturation: a.saturation }));
  if (a.blur) out.push(new filters.Blur({ blur: a.blur }));
  return out as FabricImage['filters'];
}

type Raw = Record<string, any>;

function walk(objects: Raw[], visit: (o: Raw) => void) {
  for (const o of objects) {
    visit(o);
    if (Array.isArray(o.objects)) walk(o.objects, visit);
    if (o.clipPath) walk([o.clipPath], visit);
  }
}

function fontsIn(objects: Raw[]): string[] {
  const set = new Set<string>();
  walk(objects, (o) => typeof o.fontFamily === 'string' && set.add(o.fontFamily));
  return [...set];
}

const isText = (o: FabricObject | undefined): o is Textbox => o instanceof Textbox;

/** Move and scale one live object, as when a template is fitted to a page. */
function fitObject(o: FabricObject, s: number, dx: number, dy: number) {
  o.left = o.left * s + dx;
  o.top = o.top * s + dy;
  if (isText(o)) {
    o.set({ fontSize: o.fontSize * s, width: o.width * s });
  } else {
    o.scaleX *= s;
    o.scaleY *= s;
    if (o.strokeUniform && o.strokeWidth) o.strokeWidth *= s;
  }
  o.setCoords();
}

/** The same transform on serialised objects, for pages that are not on screen. */
function fitJson(o: Raw, s: number, dx: number, dy: number) {
  o.left = (o.left ?? 0) * s + dx;
  o.top = (o.top ?? 0) * s + dy;
  if (o.type === 'Textbox') {
    o.fontSize = (o.fontSize ?? 40) * s;
    o.width = (o.width ?? 100) * s;
  } else {
    o.scaleX = (o.scaleX ?? 1) * s;
    o.scaleY = (o.scaleY ?? 1) * s;
    if (o.strokeUniform && o.strokeWidth) o.strokeWidth *= s;
  }
}

// ───────────────────────── Template builder ─────────────────────────
export interface TextOpts {
  size: number;
  font?: string;
  weight?: string | number;
  italic?: boolean;
  fill?: Fill;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  spacing?: number;
  rtl?: boolean;
  opacity?: number;
  angle?: number;
}

/** Templates describe a page with top-left coordinates; this turns them into fabric objects. */
export class Builder {
  items: FabricObject[] = [];
  bg: Fill = '#ffffff';
  fonts = new Set<string>();
  constructor(
    public w: number,
    public h: number,
  ) {}

  private push<T extends FabricObject>(o: T, name: string): T {
    o.set({ id: uid(), name });
    this.items.push(o);
    return o;
  }

  background(fill: Fill) {
    this.bg = fill;
  }

  rect(x: number, y: number, w: number, h: number, o: Raw = {}) {
    return this.push(new Rect({ left: x + w / 2, top: y + h / 2, width: w, height: h, strokeWidth: 0, strokeUniform: true, ...o }), o.name ?? 'Rectangle');
  }

  circle(cx: number, cy: number, r: number, o: Raw = {}) {
    return this.push(new Circle({ left: cx, top: cy, radius: r, strokeWidth: 0, strokeUniform: true, ...o }), o.name ?? 'Circle');
  }

  line(x1: number, y1: number, x2: number, y2: number, stroke: string, width = 2, o: Raw = {}) {
    return this.push(new Line([x1, y1, x2, y2], { stroke, strokeWidth: width, strokeUniform: true, ...o }), 'Line');
  }

  /** `d` is drawn in its own coordinates, then centred on (cx, cy) and scaled. */
  path(d: string, cx: number, cy: number, scale: number, o: Raw = {}) {
    return this.push(new Path(d, { left: cx, top: cy, scaleX: scale, scaleY: scale, strokeWidth: 0, strokeUniform: true, ...o }), o.name ?? 'Shape');
  }

  text(text: string, x: number, y: number, width: number, t: TextOpts) {
    const font = t.font ?? 'Plus Jakarta Sans';
    this.fonts.add(font);
    return this.push(
      new Textbox(text, {
        left: x + width / 2,
        top: y,
        originY: 'top',
        width,
        fontFamily: font,
        fontSize: t.size,
        fontWeight: t.weight ?? 400,
        fontStyle: t.italic ? 'italic' : 'normal',
        fill: t.fill ?? '#111111',
        textAlign: t.align ?? 'left',
        lineHeight: t.lineHeight ?? 1.16,
        charSpacing: t.spacing ?? 0,
        direction: t.rtl ? 'rtl' : 'ltr',
        opacity: t.opacity ?? 1,
        angle: t.angle ?? 0,
        strokeWidth: 0,
      }),
      text.split('\n')[0].slice(0, 28),
    );
  }
}

export interface Template {
  id: string;
  name: string;
  tag: string;
  w: number;
  h: number;
  build: (b: Builder) => void;
}

const thumbCache = new Map<string, string>();

/** Renders a template off screen for the Templates panel. */
export async function templateThumb(t: Template, width = 260): Promise<string> {
  const hit = thumbCache.get(t.id);
  if (hit) return hit;
  const b = new Builder(t.w, t.h);
  t.build(b);
  await Promise.all([...b.fonts].map(ensureFont));
  b.items.forEach((o) => isText(o) && o.initDimensions());
  const sc = new StaticCanvas(undefined, { width: t.w, height: t.h, enableRetinaScaling: false, renderOnAddRemove: false });
  sc.add(new Rect({ left: t.w / 2, top: t.h / 2, width: t.w, height: t.h, fill: b.bg, strokeWidth: 0 }), ...b.items);
  sc.renderAll();
  const url = sc.toCanvasElement(width / t.w).toDataURL('image/jpeg', 0.82);
  void sc.dispose();
  thumbCache.set(t.id, url);
  return url;
}

// ───────────────────────── Studio ─────────────────────────
interface Page {
  id: string;
  json: PageJson;
  thumb: string;
  undo: string[];
  redo: string[];
}

export type TextPreset = 'heading' | 'subheading' | 'body' | 'arabic';
export type AlignDir = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
export type OrderDir = 'front' | 'forward' | 'backward' | 'back';

const BLANK_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const HISTORY = 60;

export class Studio {
  canvas: Canvas;
  id = uid();
  name = 'Untitled design';
  w = 1080;
  h = 1080;
  pages: Page[] = [];
  pageIndex = 0;
  assets: Record<string, string> = {};
  uploads: string[] = [];

  version = 0;
  zoom = 1;
  fitMode = true;
  saved = true;
  ready = false;
  drawing = false;
  hand = false;
  brush = { color: '#641C34', width: 8 };

  private host: HTMLElement;
  private el: HTMLCanvasElement;
  private ro: ResizeObserver;
  private listeners = new Set<() => void>();
  private chain: Promise<unknown> = Promise.resolve();
  private loading = false;
  private dead = false;
  private bg!: Rect;
  private saveTimer = 0;
  private clipboard: FabricObject[] = [];
  private pasteCount = 0;
  private guides: { x: number | null; y: number | null } = { x: null, y: null };
  private snapLines: { xs: number[]; ys: number[] } | null = null;
  private hovered: FabricObject | null = null;
  private pinch: { d: number; cx: number; cy: number } | null = null;
  private panFrom: { x: number; y: number } | null = null;
  private checker: CanvasPattern | null = null;
  private disposers: (() => void)[] = [];

  constructor(host: HTMLElement) {
    this.host = host;
    this.el = document.createElement('canvas');
    host.appendChild(this.el);
    this.canvas = new Canvas(this.el, {
      width: host.clientWidth || 800,
      height: host.clientHeight || 600,
      preserveObjectStacking: true,
      controlsAboveOverlay: true,
      stopContextMenu: true,
      selectionColor: 'rgba(205,170,125,0.14)',
      selectionBorderColor: '#CDAA7D',
      selectionLineWidth: 1,
      targetFindTolerance: window.matchMedia('(pointer: coarse)').matches ? 14 : 7,
    });
    this.canvas.freeDrawingBrush = new PencilBrush(this.canvas);
    this.ro = new ResizeObserver(() => this.resizeStage());
    this.ro.observe(host);
    this.bind();
  }

  // ── subscriptions ──
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  getVersion = () => this.version;
  bump = () => {
    this.version++;
    this.listeners.forEach((fn) => fn());
  };

  private run<T>(fn: () => Promise<T>): Promise<T> {
    // A disposed studio quietly drops whatever was still queued.
    const guarded = () => (this.dead ? (Promise.resolve(undefined) as Promise<T>) : fn());
    const next = this.chain.then(guarded, guarded);
    this.chain = next.catch((err) => console.error(err));
    return next;
  }

  get page(): Page {
    return this.pages[this.pageIndex];
  }

  dispose() {
    this.dead = true;
    window.clearTimeout(this.saveTimer);
    if (this.ready && !this.saved) void this.save();
    this.ro.disconnect();
    this.disposers.forEach((d) => d());
    this.listeners.clear();
    void this.canvas.dispose().finally(() => this.host.replaceChildren());
  }

  // ───────────────────────── Document life-cycle ─────────────────────────
  private blankPage(fill: Fill = '#ffffff'): Page {
    const json = { objects: [this.makeBg(fill).toObject() as Raw] };
    return { id: uid(), json, thumb: '', undo: [JSON.stringify(json)], redo: [] };
  }

  private makeBg(fill: Fill): Rect {
    return new Rect({
      left: this.w / 2,
      top: this.h / 2,
      width: this.w,
      height: this.h,
      fill,
      strokeWidth: 0,
      id: 'bg',
      name: 'Background',
      isBg: true,
    });
  }

  newDesign(w: number, h: number, name = 'Untitled design', template?: Template) {
    return this.run(async () => {
      if (this.ready && !this.saved) await this.save();
      this.id = uid();
      this.name = name;
      this.w = Math.round(w);
      this.h = Math.round(h);
      this.assets = {};
      this.uploads = [];
      this.pages = [this.blankPage()];
      this.pageIndex = 0;
      await this.restore(this.page.json);
      if (this.dead) return;
      this.ready = true;
      this.fit();
      if (template) await this.placeTemplate(template);
      if (this.dead) return;
      this.page.undo = [JSON.stringify(this.snapshot())];
      this.page.json = this.snapshot();
      this.touch();
    });
  }

  open(id: string) {
    return this.run(async () => {
      const d = await getDesign(id);
      if (!d || this.dead) return false;
      if (this.ready && !this.saved) await this.save();
      this.load(d);
      await this.restore(this.page.json);
      this.ready = true;
      this.saved = true;
      this.fit();
      this.refreshThumbs();
      this.bump();
      return true;
    });
  }

  private load(d: SavedDesign) {
    this.id = d.id;
    this.name = d.name;
    this.w = d.w;
    this.h = d.h;
    this.assets = d.assets ?? {};
    this.uploads = d.uploads ?? Object.keys(this.assets);
    this.pages = d.pages.map((p) => ({ id: p.id, json: p.json, thumb: '', undo: [JSON.stringify(p.json)], redo: [] }));
    this.pageIndex = 0;
  }

  private toSaved(): SavedDesign {
    return {
      id: this.id,
      name: this.name,
      w: this.w,
      h: this.h,
      pages: this.pages.map((p) => ({ id: p.id, json: p.json })),
      assets: this.assets,
      uploads: this.uploads,
      thumb: this.pages[0]?.thumb ?? '',
      updatedAt: Date.now(),
    };
  }

  async save(): Promise<boolean> {
    if (!this.ready) return false;
    window.clearTimeout(this.saveTimer);
    const ok = await putDesign(this.toSaved());
    if (ok) {
      this.saved = true;
      this.bump();
    }
    return ok;
  }

  rename(name: string) {
    this.name = name || 'Untitled design';
    this.touch();
  }

  /** Something changed: refresh the page thumbnail and save shortly after. */
  private touch() {
    this.saved = false;
    window.clearTimeout(this.saveTimer);
    this.saveTimer = window.setTimeout(() => {
      if (this.dead) return;
      this.page.thumb = this.thumbNow();
      void this.save();
    }, 700);
    this.bump();
  }

  exportProject(): Blob {
    return new Blob([JSON.stringify({ app: 'khayalume', format: 1, ...this.toSaved() })], { type: 'application/json' });
  }

  importProject(text: string) {
    return this.run(async () => {
      const d = JSON.parse(text) as SavedDesign & { app?: string };
      if (d.app !== 'khayalume' || !Array.isArray(d.pages) || !d.pages.length) throw new Error('Not a Khayalume project file');
      if (this.ready && !this.saved) await this.save();
      this.load({ ...d, id: uid() });
      await this.restore(this.page.json);
      this.ready = true;
      this.fit();
      this.refreshThumbs();
      this.touch();
    });
  }

  // ───────────────────────── Serialisation ─────────────────────────
  /** The current page as JSON, with uploaded images replaced by short asset references. */
  private snapshot(): PageJson {
    const data = this.canvas.toObject() as { objects: Raw[] };
    walk(data.objects, (o) => {
      if (o.type === 'Image' && o.assetId) o.src = `asset:${o.assetId}`;
    });
    return { objects: data.objects };
  }

  private expand(json: PageJson): { objects: Raw[] } {
    const data = structuredClone(json) as { objects: Raw[] };
    walk(data.objects, (o) => {
      if (typeof o.src === 'string' && o.src.startsWith('asset:')) o.src = this.assets[o.src.slice(6)] ?? BLANK_PIXEL;
    });
    return data;
  }

  private async restore(json: PageJson) {
    this.loading = true;
    const c = this.canvas;
    c.discardActiveObject();
    const data = this.expand(json);
    await Promise.all(fontsIn(data.objects).map(ensureFont));
    await c.loadFromJSON(data);
    if (this.dead) return;
    c.getObjects().forEach((o) => this.applyMeta(o));
    let bg = c.getObjects().find((o) => o.isBg) as Rect | undefined;
    if (!bg) {
      bg = this.makeBg('#ffffff');
      c.insertAt(0, bg);
      this.applyMeta(bg);
    }
    this.bg = bg;
    c.clipPath = new Rect({ left: this.w / 2, top: this.h / 2, width: this.w, height: this.h, strokeWidth: 0 });
    this.hovered = null;
    this.loading = false;
    c.requestRenderAll();
    this.bump();
  }

  private applyMeta(o: FabricObject) {
    if (o.isBg) {
      o.set({ selectable: false, evented: false, hasControls: false, hoverCursor: 'default' });
      return;
    }
    const L = !!o.locked;
    o.set({ lockMovementX: L, lockMovementY: L, lockRotation: L, lockScalingX: L, lockScalingY: L, hasControls: !L });
    if (isText(o)) o.set({ editable: !L });
    if (!o.id) o.id = uid();
    // An outline with nothing inside it (a frame, a ring, a pen stroke) is picked by its line,
    // so a border around the page does not swallow every click on the page.
    const hollow = !o.fill && !!o.stroke && !isText(o) && !(o instanceof Group) && !(o instanceof Line);
    o.perPixelTargetFind = hollow;
  }

  /** Record the current state as an undo step. */
  commit = () => {
    if (this.loading || !this.ready) return;
    const page = this.page;
    const snap = this.snapshot();
    const s = JSON.stringify(snap);
    if (page.undo[page.undo.length - 1] === s) return;
    page.json = snap;
    page.undo.push(s);
    if (page.undo.length > HISTORY) page.undo.shift();
    page.redo = [];
    this.touch();
  };

  get canUndo() {
    return !!this.page && this.page.undo.length > 1;
  }
  get canRedo() {
    return !!this.page && this.page.redo.length > 0;
  }

  undo() {
    return this.run(async () => {
      const p = this.page;
      if (p.undo.length < 2) return;
      p.redo.push(p.undo.pop()!);
      p.json = JSON.parse(p.undo[p.undo.length - 1]);
      await this.restore(p.json);
      this.touch();
    });
  }

  redo() {
    return this.run(async () => {
      const p = this.page;
      const s = p.redo.pop();
      if (!s) return;
      p.undo.push(s);
      p.json = JSON.parse(s);
      await this.restore(p.json);
      this.touch();
    });
  }

  // ───────────────────────── View ─────────────────────────
  private resizeStage() {
    const { clientWidth: cw, clientHeight: ch } = this.host;
    if (!cw || !ch || this.dead) return;
    this.canvas.setDimensions({ width: cw, height: ch });
    if (this.fitMode) this.fit();
    else this.canvas.requestRenderAll();
  }

  fit = () => {
    const c = this.canvas;
    const pad = c.width < 640 ? 20 : 48;
    const z = Math.max(0.02, Math.min((c.width - pad * 2) / this.w, (c.height - pad * 2) / this.h));
    c.setViewportTransform([z, 0, 0, z, (c.width - this.w * z) / 2, (c.height - this.h * z) / 2]);
    this.zoom = z;
    this.fitMode = true;
    this.bump();
  };

  /** Zoom to `z`, keeping the viewport point (x, y) still. Defaults to the stage centre. */
  setZoom = (z: number, x = this.canvas.width / 2, y = this.canvas.height / 2) => {
    const next = clamp(z, 0.05, 8);
    this.canvas.zoomToPoint(new Point(x, y), next);
    this.zoom = next;
    this.fitMode = false;
    this.bump();
  };

  zoomBy = (factor: number) => this.setZoom(this.zoom * factor);

  private panBy(dx: number, dy: number) {
    const v = this.canvas.viewportTransform;
    this.canvas.setViewportTransform([v[0], 0, 0, v[3], v[4] + dx, v[5] + dy]);
    this.fitMode = false;
  }

  setHand(on: boolean) {
    this.hand = on;
    if (on) this.setDrawing(false);
    const c = this.canvas;
    c.selection = !on;
    c.skipTargetFind = on;
    c.defaultCursor = on ? 'grab' : 'default';
    if (on) c.discardActiveObject();
    c.requestRenderAll();
    this.bump();
  }

  setDrawing(on: boolean, brush?: Partial<{ color: string; width: number }>) {
    if (brush) Object.assign(this.brush, brush);
    if (on && this.hand) this.setHand(false);
    this.drawing = on;
    const c = this.canvas;
    c.isDrawingMode = on;
    if (on) c.discardActiveObject();
    const b = c.freeDrawingBrush!;
    b.color = this.brush.color;
    b.width = this.brush.width;
    c.requestRenderAll();
    this.bump();
  }

  // ───────────────────────── Events ─────────────────────────
  private bind() {
    const c = this.canvas;
    const sel = () => this.bump();
    c.on('selection:created', sel);
    c.on('selection:updated', sel);
    c.on('selection:cleared', sel);

    c.on('object:modified', (e) => {
      const t = e.target;
      // Corner-scaling text changes its size, not its scale, so the font size shown stays true.
      if (isText(t) && (t.scaleX !== 1 || t.scaleY !== 1)) {
        const s = t.scaleX;
        t.set({ fontSize: Math.max(4, Math.round(t.fontSize * s * 10) / 10), width: t.width * s, scaleX: 1, scaleY: 1 });
        t.initDimensions();
        t.setCoords();
      }
      this.commit();
    });

    c.on('path:created', (e) => {
      const path = (e as unknown as { path: FabricObject }).path;
      path.set({ id: uid(), name: 'Drawing', strokeUniform: true });
      this.commit();
    });

    c.on('text:changed', () => this.bump());

    // Snapping to the page and to other objects.
    c.on('object:moving', (e) => this.snap(e.target, e.e as MouseEvent));
    c.on('mouse:up', () => {
      this.snapLines = null;
      this.panFrom = null;
      if (this.hand) c.setCursor('grab');
      if (this.guides.x !== null || this.guides.y !== null) {
        this.guides = { x: null, y: null };
        c.requestRenderAll();
      }
    });

    c.on('mouse:over', (e) => {
      if (e.target && !e.target.isBg && e.target !== c.getActiveObject()) {
        this.hovered = e.target;
        c.requestRenderAll();
      }
    });
    c.on('mouse:out', () => {
      if (this.hovered) {
        this.hovered = null;
        c.requestRenderAll();
      }
    });

    // Hand tool and middle-button panning.
    c.on('mouse:down', (e) => {
      const ev = e.e as MouseEvent;
      if (this.hand && !('touches' in ev && (ev as unknown as TouchEvent).touches.length > 1)) {
        const p = c.getViewportPoint(ev);
        this.panFrom = { x: p.x, y: p.y };
        c.setCursor('grabbing');
      }
    });
    c.on('mouse:move', (e) => {
      if (!this.panFrom) return;
      const p = c.getViewportPoint(e.e);
      this.panBy(p.x - this.panFrom.x, p.y - this.panFrom.y);
      this.panFrom = { x: p.x, y: p.y };
      c.setCursor('grabbing');
    });

    // Wheel: pinch / Ctrl zooms about the pointer, otherwise it pans.
    c.on('mouse:wheel', (opt) => {
      const e = opt.e as WheelEvent;
      e.preventDefault();
      e.stopPropagation();
      if (e.ctrlKey || e.metaKey) {
        const p = c.getViewportPoint(e);
        this.setZoom(this.zoom * Math.exp(-e.deltaY * 0.01), p.x, p.y);
      } else {
        this.panBy(-e.deltaX, -e.deltaY);
        this.bump();
      }
    });

    c.on('after:render', ({ ctx }) => this.decorate(ctx));

    // Two-finger pinch and pan on touch screens. Listening in the capture phase lets us
    // keep the second finger away from fabric, which only understands one pointer.
    const h = this.host;
    const opts = { capture: true, passive: false } as const;
    const start = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      e.stopPropagation();
      const internal = c as unknown as Raw;
      internal._currentTransform = null;
      internal._groupSelector = null;
      if (internal._isCurrentlyDrawing) {
        internal._isCurrentlyDrawing = false;
        c.clearContext(c.contextTop);
      }
      const active = c.getActiveObject() as Raw | undefined;
      if (active) active.__lastSelected = false;
      this.pinch = this.touchInfo(e);
    };
    const move = (e: TouchEvent) => {
      if (!this.pinch || e.touches.length < 2) return;
      e.preventDefault();
      e.stopPropagation();
      const now = this.touchInfo(e);
      this.panBy(now.cx - this.pinch.cx, now.cy - this.pinch.cy);
      this.setZoom(this.zoom * (now.d / this.pinch.d), now.cx, now.cy);
      this.pinch = now;
    };
    const end = (e: TouchEvent) => {
      if (this.pinch && e.touches.length < 2) this.pinch = null;
    };
    h.addEventListener('touchstart', start, opts);
    h.addEventListener('touchmove', move, opts);
    h.addEventListener('touchend', end, opts);
    h.addEventListener('touchcancel', end, opts);
    this.disposers.push(() => {
      h.removeEventListener('touchstart', start, opts);
      h.removeEventListener('touchmove', move, opts);
      h.removeEventListener('touchend', end, opts);
      h.removeEventListener('touchcancel', end, opts);
    });
  }

  private touchInfo(e: TouchEvent) {
    const r = this.host.getBoundingClientRect();
    const [a, b] = [e.touches[0], e.touches[1]];
    return {
      d: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)),
      cx: (a.clientX + b.clientX) / 2 - r.left,
      cy: (a.clientY + b.clientY) / 2 - r.top,
    };
  }

  private snap(t: FabricObject | undefined, ev?: MouseEvent) {
    if (!t || ev?.altKey) return;
    if (!this.snapLines) {
      const xs = [0, this.w / 2, this.w];
      const ys = [0, this.h / 2, this.h];
      const moving = new Set(this.canvas.getActiveObjects());
      for (const o of this.canvas.getObjects()) {
        if (o.isBg || !o.visible || moving.has(o) || o === t) continue;
        const b = o.getBoundingRect();
        xs.push(b.left, b.left + b.width / 2, b.left + b.width);
        ys.push(b.top, b.top + b.height / 2, b.top + b.height);
        if (xs.length > 180) break;
      }
      this.snapLines = { xs, ys };
    }
    const tol = 7 / this.zoom;
    const r = t.getBoundingRect();
    const nearest = (mine: number[], lines: number[]) => {
      let best = tol;
      let delta = 0;
      let at: number | null = null;
      for (const m of mine)
        for (const l of lines) {
          const d = l - m;
          if (Math.abs(d) < best) {
            best = Math.abs(d);
            delta = d;
            at = l;
          }
        }
      return { delta, at };
    };
    const sx = nearest([r.left, r.left + r.width / 2, r.left + r.width], this.snapLines.xs);
    const sy = nearest([r.top, r.top + r.height / 2, r.top + r.height], this.snapLines.ys);
    if (sx.at !== null) t.left += sx.delta;
    if (sy.at !== null) t.top += sy.delta;
    if (sx.at !== null || sy.at !== null) t.setCoords();
    this.guides = { x: sx.at, y: sy.at };
  }

  /** Page outline, transparency checker, hover outline and snap guides, drawn over the scene. */
  private decorate(ctx: CanvasRenderingContext2D) {
    const c = this.canvas;
    if ((c as unknown as Raw).skipControlsDrawing || !this.bg) return; // an export or thumbnail render
    const v = c.viewportTransform;
    const z = v[0];
    ctx.save();
    ctx.transform(z, 0, 0, z, v[4], v[5]);

    if (!this.bg.fill) {
      ctx.save();
      ctx.globalCompositeOperation = 'destination-over';
      ctx.fillStyle = this.checkerPattern(ctx);
      ctx.scale(1 / z, 1 / z);
      ctx.fillRect(0, 0, this.w * z, this.h * z);
      ctx.restore();
    }

    ctx.lineWidth = 1 / z;
    ctx.strokeStyle = 'rgba(205,170,125,0.35)';
    ctx.strokeRect(0, 0, this.w, this.h);

    if (this.hovered && this.hovered.canvas === c && !this.drawing) {
      const pts = this.hovered.getCoords();
      ctx.strokeStyle = '#CDAA7D';
      ctx.lineWidth = 1.5 / z;
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.closePath();
      ctx.stroke();
    }

    if (this.guides.x !== null || this.guides.y !== null) {
      ctx.strokeStyle = '#E0457B';
      ctx.lineWidth = 1 / z;
      ctx.beginPath();
      if (this.guides.x !== null) {
        ctx.moveTo(this.guides.x, -9999);
        ctx.lineTo(this.guides.x, 9999 + this.h);
      }
      if (this.guides.y !== null) {
        ctx.moveTo(-9999, this.guides.y);
        ctx.lineTo(9999 + this.w, this.guides.y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private checkerPattern(ctx: CanvasRenderingContext2D): CanvasPattern | string {
    if (!this.checker) {
      const t = document.createElement('canvas');
      t.width = t.height = 20;
      const x = t.getContext('2d')!;
      x.fillStyle = '#ffffff';
      x.fillRect(0, 0, 20, 20);
      x.fillStyle = '#e2e2e2';
      x.fillRect(0, 0, 10, 10);
      x.fillRect(10, 10, 10, 10);
      this.checker = ctx.createPattern(t, 'repeat');
    }
    return this.checker ?? '#ffffff';
  }

  // ───────────────────────── Selection helpers ─────────────────────────
  active(): FabricObject | undefined {
    return this.canvas.getActiveObject();
  }

  actives(): FabricObject[] {
    return this.canvas.getActiveObjects().filter((o) => !o.isBg);
  }

  objects(): FabricObject[] {
    return this.canvas.getObjects().filter((o) => !o.isBg);
  }

  /** Objects sorted bottom-to-top, whatever order they were clicked in. */
  private ordered(objs: FabricObject[]): FabricObject[] {
    const all = this.canvas.getObjects();
    return [...objs].sort((a, b) => all.indexOf(a) - all.indexOf(b));
  }

  select(objs: FabricObject[]) {
    const c = this.canvas;
    c.discardActiveObject();
    if (objs.length === 1) c.setActiveObject(objs[0]);
    else if (objs.length > 1) c.setActiveObject(new ActiveSelection(objs, { canvas: c }));
    c.requestRenderAll();
    this.bump();
  }

  selectAll() {
    this.select(this.objects().filter((o) => o.visible && !o.locked));
  }

  deselect() {
    this.canvas.discardActiveObject();
    this.canvas.requestRenderAll();
    this.bump();
  }

  private place(objs: FabricObject[], record = true) {
    const c = this.canvas;
    objs.forEach((o) => {
      if (!o.id) o.id = uid();
      this.applyMeta(o);
      c.add(o);
    });
    if (this.drawing) this.setDrawing(false);
    this.select(objs);
    if (record) this.commit();
  }

  /** Where new things land: the page centre, nudged so repeated adds do not stack exactly. */
  private spot() {
    const n = this.objects().length % 6;
    return { x: this.w / 2 + n * 14, y: this.h / 2 + n * 14 };
  }

  // ───────────────────────── Adding things ─────────────────────────
  async addText(preset: TextPreset, overrides: Raw = {}) {
    const base = Math.min(this.w, this.h);
    const p = {
      heading: { text: 'Add a heading', size: 0.095, font: 'Cormorant Garamond', weight: 700 },
      subheading: { text: 'Add a subheading', size: 0.052, font: 'Plus Jakarta Sans', weight: 700 },
      body: { text: 'Add a little bit of body text', size: 0.03, font: 'Plus Jakarta Sans', weight: 400 },
      arabic: { text: 'خَيَال', size: 0.12, font: 'Aref Ruqaa', weight: 700 },
    }[preset];
    const font = (overrides.fontFamily as string) ?? p.font;
    await ensureFont(font);
    const { x, y } = this.spot();
    const width = Math.min(this.w * 0.78, Math.max(this.w * 0.4, base * p.size * 9));
    const t = new Textbox(p.text, {
      left: x,
      top: y - (base * p.size) / 2,
      originY: 'top',
      width,
      fontFamily: font,
      fontSize: Math.round(base * p.size),
      fontWeight: p.weight,
      fill: '#1A060D',
      textAlign: 'center',
      lineHeight: 1.16,
      strokeWidth: 0,
      direction: preset === 'arabic' ? 'rtl' : 'ltr',
      name: preset === 'arabic' ? 'Arabic text' : p.text.replace('Add a ', '').replace(/^./, (m) => m.toUpperCase()),
      ...overrides,
    });
    this.place([t]);
    return t;
  }

  addShape(def: ShapeDef, fill = '#CDAA7D') {
    const size = Math.min(this.w, this.h) * 0.26;
    const { x, y } = this.spot();
    const common = { left: x, top: y, fill, strokeWidth: 0, strokeUniform: true, name: def.name };
    let o: FabricObject;
    switch (def.prim) {
      case 'rect':
        o = new Rect({ ...common, width: size, height: size });
        break;
      case 'rounded':
        o = new Rect({ ...common, width: size, height: size, rx: size * 0.16, ry: size * 0.16 });
        break;
      case 'pill':
        o = new Rect({ ...common, width: size * 1.6, height: size * 0.55, rx: size * 0.275, ry: size * 0.275 });
        break;
      case 'circle':
        o = new Circle({ ...common, radius: size / 2 });
        break;
      case 'ellipse':
        o = new Ellipse({ ...common, rx: size * 0.7, ry: size * 0.45 });
        break;
      case 'triangle':
        o = new Triangle({ ...common, width: size, height: size * 0.9 });
        break;
      case 'frame':
        o = new Rect({ ...common, width: size * 1.2, height: size * 1.5, fill: '', stroke: fill, strokeWidth: Math.max(2, size * 0.03) });
        break;
      case 'ring':
        o = new Circle({ ...common, radius: size / 2, fill: '', stroke: fill, strokeWidth: Math.max(2, size * 0.05) });
        break;
      default:
        o = new Path(def.d!, { ...common, scaleX: size / 100, scaleY: size / 100 });
    }
    this.place([o]);
  }

  addLine(def: LineDef, color = '#1A060D') {
    const len = this.w * 0.4;
    const { x, y } = this.spot();
    const k = def.width * 2.4;
    const common = { left: x, top: y, stroke: color, strokeWidth: def.width, strokeUniform: true, strokeLineCap: 'round' as const, name: def.name };
    let o: FabricObject;
    if (def.arrow) {
      const head = (tip: number, dir: 1 | -1) => `M ${tip - dir * k} ${-k * 0.7} L ${tip} 0 L ${tip - dir * k} ${k * 0.7}`;
      const d = `M 0 0 L ${len} 0 ${head(len, 1)}${def.arrow === 'both' ? ` ${head(0, -1)}` : ''}`;
      o = new Path(d, { ...common, fill: '', strokeLineJoin: 'round' });
    } else {
      o = new Line([0, 0, len, 0], { ...common, strokeDashArray: def.dash ?? null, strokeLineCap: def.dash?.[0] === 1 ? 'round' : 'butt' });
    }
    this.place([o]);
  }

  /** Place inline SVG (an icon or ornament) as one editable group. */
  async addSvg(markup: string, name: string, color = '#1A060D', scaleTo = 0.24) {
    const { objects, options } = await loadSVGFromString(markup.replace(/currentColor/g, color));
    const parts = objects.filter((o): o is FabricObject => !!o);
    if (!parts.length) return;
    parts.forEach((p) => p.set({ strokeUniform: false }));
    const g = util.groupSVGElements(parts, options);
    const { x, y } = this.spot();
    const target = Math.min(this.w, this.h) * scaleTo;
    const s = target / Math.max(g.width || 1, g.height || 1);
    g.set({ left: x, top: y, scaleX: s, scaleY: s, name });
    this.place([g]);
  }

  /** Read image files, shrink very large ones, and remember them as assets. */
  async addUploads(files: File[], placeFirst = true): Promise<number> {
    let added = 0;
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      const src = await downscale(file).catch(() => null);
      if (!src) continue;
      const id = uid();
      this.assets[id] = src;
      this.uploads.unshift(id);
      if (placeFirst && added === 0) await this.addImage(id);
      added++;
    }
    if (added) this.touch();
    return added;
  }

  async addImage(assetId: string) {
    const src = this.assets[assetId];
    if (!src) return;
    const img = await FabricImage.fromURL(src);
    const { x, y } = this.spot();
    const s = Math.min((this.w * 0.62) / img.width, (this.h * 0.62) / img.height, 1.5);
    img.set({ left: x, top: y, scaleX: s, scaleY: s, assetId, name: 'Image' });
    this.place([img]);
  }

  removeUpload(assetId: string) {
    this.uploads = this.uploads.filter((u) => u !== assetId);
    this.touch();
  }

  // ───────────────────────── Editing ─────────────────────────
  /** Set properties on everything selected. `record: false` is for live slider drags. */
  update(props: Raw, record = true) {
    const objs = this.actives();
    if (!objs.length) return;
    objs.forEach((o) => {
      o.set(props);
      if (isText(o)) o.initDimensions();
      this.applyMeta(o);
      o.setCoords();
    });
    // A multi-selection caches its bounds; nudge it to recompute after children change.
    const a = this.active();
    if (a instanceof ActiveSelection) a.triggerLayout?.();
    this.canvas.requestRenderAll();
    if (record) this.commit();
    else this.bump();
  }

  /** Colour applies to fills, or to strokes for outline-only art such as icons and lines. */
  setColor(color: Fill, record = true) {
    const paint = (o: FabricObject) => {
      if (o instanceof Group) return o.getObjects().forEach(paint);
      const hasFill = !!o.fill && o.fill !== 'none' && o.fill !== 'transparent';
      const hasStroke = !!o.stroke && o.stroke !== 'none' && (o.strokeWidth ?? 0) > 0;
      if (hasStroke && !hasFill) o.set('stroke', color);
      else o.set('fill', color);
      o.dirty = true;
    };
    this.actives().forEach((o) => {
      paint(o);
      o.dirty = true;
      this.applyMeta(o);
    });
    this.canvas.requestRenderAll();
    if (record) this.commit();
    else this.bump();
  }

  /** The colour a mixed object mostly shows, for the toolbar swatch. */
  colorOf(o: FabricObject): unknown {
    if (o instanceof Group) {
      const first = o.getObjects()[0];
      return first ? this.colorOf(first) : '';
    }
    const hasFill = !!o.fill && o.fill !== 'none' && o.fill !== 'transparent';
    return hasFill ? o.fill : o.stroke || '';
  }

  async setFont(family: string) {
    await ensureFont(family);
    this.update({ fontFamily: family });
  }

  setImageAdjust(patch: Partial<ImageAdjust>, record = true) {
    this.actives().forEach((o) => {
      if (!(o instanceof FabricImage)) return;
      o.adj = { ...NO_ADJUST, ...o.adj, ...patch };
      o.filters = buildFilters(o.adj);
      o.applyFilters();
    });
    this.canvas.requestRenderAll();
    if (record) this.commit();
    else this.bump();
  }

  /** Round the corners of an image: 0 is square, 0.5 is a circle or pill. */
  setImageRound(round: number, record = true) {
    this.actives().forEach((o) => {
      if (!(o instanceof FabricImage)) return;
      o.round = round;
      const r = Math.min(o.width, o.height) * round;
      o.clipPath = round > 0 ? new Rect({ left: 0, top: 0, width: o.width, height: o.height, rx: r, ry: r, strokeWidth: 0 }) : undefined;
      o.dirty = true;
    });
    this.canvas.requestRenderAll();
    if (record) this.commit();
    else this.bump();
  }

  /** Make the selected image cover the whole page, just above the background. */
  imageToBackground() {
    const o = this.active();
    if (!(o instanceof FabricImage)) return;
    const s = Math.max(this.w / o.width, this.h / o.height);
    o.set({ left: this.w / 2, top: this.h / 2, scaleX: s, scaleY: s, angle: 0 });
    o.setCoords();
    this.canvas.moveObjectTo(o, 1);
    this.commit();
    this.canvas.requestRenderAll();
  }

  setBackground(fill: Fill | '') {
    this.bg.set('fill', fill);
    this.canvas.requestRenderAll();
    this.commit();
  }

  get background(): unknown {
    return this.bg?.fill ?? '';
  }

  remove() {
    const objs = this.actives();
    if (!objs.length) return;
    this.canvas.discardActiveObject();
    this.canvas.remove(...objs);
    this.canvas.requestRenderAll();
    this.commit();
  }

  private async clones(objs: FabricObject[]): Promise<FabricObject[]> {
    const out = await Promise.all(objs.map((o) => o.clone()));
    out.forEach((o) => (o.id = uid()));
    return out;
  }

  async duplicate() {
    const src = this.ordered(this.actives());
    if (!src.length) return;
    this.canvas.discardActiveObject(); // restores absolute positions on the originals
    const copies = await this.clones(src);
    const d = Math.min(this.w, this.h) * 0.03;
    copies.forEach((o) => o.set({ left: o.left + d, top: o.top + d }));
    this.place(copies);
  }

  async copy() {
    const src = this.ordered(this.actives());
    if (!src.length) return;
    const a = this.active();
    this.canvas.discardActiveObject();
    this.clipboard = await this.clones(src);
    this.pasteCount = 0;
    this.select(a instanceof ActiveSelection ? src : a ? [a] : []);
  }

  async cut() {
    await this.copy();
    this.remove();
  }

  get canPaste() {
    return this.clipboard.length > 0;
  }

  async paste() {
    if (!this.clipboard.length) return;
    this.pasteCount++;
    const copies = await this.clones(this.clipboard);
    const d = Math.min(this.w, this.h) * 0.03 * this.pasteCount;
    copies.forEach((o) => o.set({ left: o.left + d, top: o.top + d }));
    this.place(copies);
  }

  group() {
    const a = this.active();
    if (!(a instanceof ActiveSelection)) return;
    const c = this.canvas;
    const objs = this.ordered(a.getObjects());
    const at = c.getObjects().indexOf(objs[objs.length - 1]);
    c.discardActiveObject();
    c.remove(...objs);
    const g = new Group(objs, { id: uid(), name: 'Group' });
    c.insertAt(Math.min(at - objs.length + 1, c.getObjects().length), g);
    this.select([g]);
    this.commit();
  }

  ungroup() {
    const g = this.active();
    if (!(g instanceof Group) || g instanceof ActiveSelection) return;
    const c = this.canvas;
    const at = c.getObjects().indexOf(g);
    c.discardActiveObject();
    const items = g.removeAll();
    c.remove(g);
    items.forEach((o, i) => {
      if (!o.id) o.id = uid();
      this.applyMeta(o);
      c.insertAt(at + i, o);
    });
    this.select(items);
    this.commit();
  }

  order(dir: OrderDir) {
    const c = this.canvas;
    const up = this.ordered(this.actives()); // bottom first
    const down = [...up].reverse();
    // Walking in the right direction keeps a multi-selection in its own relative order.
    if (dir === 'front') up.forEach((o) => c.bringObjectToFront(o));
    if (dir === 'back') down.forEach((o) => c.sendObjectToBack(o));
    if (dir === 'forward') down.forEach((o) => c.bringObjectForward(o));
    if (dir === 'backward') up.forEach((o) => c.getObjects().indexOf(o) > 1 && c.sendObjectBackwards(o));
    c.sendObjectToBack(this.bg);
    c.requestRenderAll();
    this.commit();
  }

  align(dir: AlignDir) {
    const a = this.active();
    if (!a) return;
    const r = a.getBoundingRect();
    if (dir === 'left') a.left -= r.left;
    if (dir === 'center') a.left += this.w / 2 - (r.left + r.width / 2);
    if (dir === 'right') a.left += this.w - (r.left + r.width);
    if (dir === 'top') a.top -= r.top;
    if (dir === 'middle') a.top += this.h / 2 - (r.top + r.height / 2);
    if (dir === 'bottom') a.top += this.h - (r.top + r.height);
    a.setCoords();
    this.canvas.requestRenderAll();
    this.commit();
  }

  nudge(dx: number, dy: number) {
    const a = this.active();
    if (!a || a.locked) return;
    a.set({ left: a.left + dx, top: a.top + dy });
    a.setCoords();
    this.canvas.requestRenderAll();
    this.commit();
  }

  flip(axis: 'x' | 'y') {
    const a = this.active();
    if (!a) return;
    if (axis === 'x') a.set('flipX', !a.flipX);
    else a.set('flipY', !a.flipY);
    this.canvas.requestRenderAll();
    this.commit();
  }

  toggleLock(target?: FabricObject) {
    const objs = target ? [target] : this.actives();
    if (!objs.length) return;
    const lock = !objs.every((o) => o.locked);
    objs.forEach((o) => {
      o.locked = lock;
      this.applyMeta(o);
    });
    this.canvas.requestRenderAll();
    this.commit();
  }

  toggleVisible(o: FabricObject) {
    o.set('visible', !o.visible);
    if (!o.visible && this.actives().includes(o)) this.canvas.discardActiveObject();
    this.canvas.requestRenderAll();
    this.commit();
  }

  setShadow(on: boolean, patch: Partial<{ color: string; blur: number; offsetX: number; offsetY: number }> = {}, record = true) {
    const base = Math.min(this.w, this.h);
    this.actives().forEach((o) => {
      if (!on) return o.set('shadow', null);
      const cur = o.shadow;
      o.set(
        'shadow',
        new Shadow({
          color: patch.color ?? cur?.color ?? 'rgba(0,0,0,0.35)',
          blur: patch.blur ?? cur?.blur ?? base * 0.02,
          offsetX: patch.offsetX ?? cur?.offsetX ?? 0,
          offsetY: patch.offsetY ?? cur?.offsetY ?? base * 0.01,
          nonScaling: true,
        }),
      );
    });
    this.canvas.requestRenderAll();
    if (record) this.commit();
    else this.bump();
  }

  /** Start typing in the selected text box. Needed on touch screens, where there is no double-click. */
  editText() {
    const t = this.active();
    if (!isText(t) || t.locked) return;
    t.enterEditing();
    t.selectAll();
    t.hiddenTextarea?.focus();
    this.canvas.requestRenderAll();
  }

  get isEditingText() {
    const t = this.active();
    return isText(t) && !!t.isEditing;
  }

  // ───────────────────────── Templates and resizing ─────────────────────────
  private async placeTemplate(t: Template) {
    const b = new Builder(t.w, t.h);
    t.build(b);
    await Promise.all([...b.fonts].map(ensureFont));
    const s = Math.min(this.w / t.w, this.h / t.h);
    const dx = (this.w - t.w * s) / 2;
    const dy = (this.h - t.h * s) / 2;
    const c = this.canvas;
    c.discardActiveObject();
    c.remove(...this.objects());
    this.bg.set('fill', b.bg);
    b.items.forEach((o) => {
      fitObject(o, s, dx, dy);
      if (isText(o)) o.initDimensions();
      this.applyMeta(o);
      c.add(o);
    });
    c.requestRenderAll();
  }

  /** Replace the current page with a template, scaled to fit. One undo step. */
  applyTemplate(t: Template) {
    return this.run(async () => {
      await this.placeTemplate(t);
      this.commit();
    });
  }

  /** Change the design size. Every page is scaled to fit and centred. */
  resize(w: number, h: number) {
    return this.run(async () => {
      const nw = clamp(Math.round(w), 40, 8000);
      const nh = clamp(Math.round(h), 40, 8000);
      if (nw === this.w && nh === this.h) return;
      this.page.json = this.snapshot();
      const s = Math.min(nw / this.w, nh / this.h);
      const dx = (nw - this.w * s) / 2;
      const dy = (nh - this.h * s) / 2;
      for (const p of this.pages) {
        for (const o of p.json.objects as Raw[]) {
          if (o.isBg) Object.assign(o, { left: nw / 2, top: nh / 2, width: nw, height: nh, scaleX: 1, scaleY: 1 });
          else fitJson(o, s, dx, dy);
        }
        p.undo = [JSON.stringify(p.json)];
        p.redo = [];
        p.thumb = '';
      }
      this.w = nw;
      this.h = nh;
      await this.restore(this.page.json);
      this.fit();
      this.refreshThumbs();
      this.touch();
    });
  }

  // ───────────────────────── Pages ─────────────────────────
  private stash() {
    this.page.json = this.snapshot();
    this.page.thumb = this.thumbNow();
  }

  gotoPage(i: number) {
    return this.run(async () => {
      if (i === this.pageIndex || !this.pages[i]) return;
      this.stash();
      this.pageIndex = i;
      await this.restore(this.page.json);
    });
  }

  addPage() {
    return this.run(async () => {
      this.stash();
      this.pages.splice(this.pageIndex + 1, 0, this.blankPage());
      this.pageIndex++;
      await this.restore(this.page.json);
      this.touch();
    });
  }

  duplicatePage() {
    return this.run(async () => {
      this.stash();
      const json = structuredClone(this.page.json);
      this.pages.splice(this.pageIndex + 1, 0, { id: uid(), json, thumb: this.page.thumb, undo: [JSON.stringify(json)], redo: [] });
      this.pageIndex++;
      await this.restore(this.page.json);
      this.touch();
    });
  }

  deletePage() {
    return this.run(async () => {
      if (this.pages.length < 2) return;
      this.pages.splice(this.pageIndex, 1);
      this.pageIndex = Math.min(this.pageIndex, this.pages.length - 1);
      await this.restore(this.page.json);
      this.touch();
    });
  }

  movePage(delta: -1 | 1) {
    const to = this.pageIndex + delta;
    if (to < 0 || to >= this.pages.length) return;
    this.stash();
    const [p] = this.pages.splice(this.pageIndex, 1);
    this.pages.splice(to, 0, p);
    this.pageIndex = to;
    this.touch();
  }

  // ───────────────────────── Rendering out ─────────────────────────
  /** A small picture of the page on screen, taken straight from the live canvas. */
  private thumbNow(): string {
    const c = this.canvas;
    const v = c.viewportTransform;
    const z = v[0];
    try {
      const el = c.toCanvasElement(240 / (this.w * z), { left: v[4], top: v[5], width: this.w * z, height: this.h * z });
      return el.toDataURL('image/jpeg', 0.72);
    } catch {
      return this.page?.thumb ?? '';
    }
  }

  private refreshThumbs() {
    void this.run(async () => {
      for (let i = 0; i < this.pages.length; i++) {
        if (this.dead) return;
        if (i === this.pageIndex) this.pages[i].thumb = this.thumbNow();
        else if (!this.pages[i].thumb) this.pages[i].thumb = (await this.renderPage(i, 240 / this.w)).toDataURL('image/jpeg', 0.72);
      }
      this.bump();
    });
  }

  /** Render any page at any scale on an off-screen canvas. */
  async renderPage(i: number, scale: number): Promise<HTMLCanvasElement> {
    const json = i === this.pageIndex ? this.snapshot() : this.pages[i].json;
    const data = this.expand(json);
    await Promise.all(fontsIn(data.objects).map(ensureFont));
    const sc = new StaticCanvas(undefined, { width: this.w, height: this.h, enableRetinaScaling: false, renderOnAddRemove: false });
    await sc.loadFromJSON(data);
    sc.renderAll();
    const out = sc.toCanvasElement(scale);
    void sc.dispose();
    return out;
  }

  async pageSvg(i: number): Promise<string> {
    const json = i === this.pageIndex ? this.snapshot() : this.pages[i].json;
    const sc = new StaticCanvas(undefined, { width: this.w, height: this.h, enableRetinaScaling: false, renderOnAddRemove: false });
    await sc.loadFromJSON(this.expand(json));
    const out = sc.toSVG({ width: `${this.w}`, height: `${this.h}`, viewBox: { x: 0, y: 0, width: this.w, height: this.h } });
    void sc.dispose();
    return out;
  }
}

/** Decode an image file and cap its longest side, so designs stay light enough to store. */
async function downscale(file: File, max = 2000): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') return dataUrl;
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not read image'));
    el.src = dataUrl;
  });
  const longest = Math.max(img.naturalWidth, img.naturalHeight);
  if (longest <= max && file.size < 1_500_000) return dataUrl;
  const s = Math.min(1, max / longest);
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
  const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
  return c.toDataURL(keepAlpha ? 'image/png' : 'image/jpeg', 0.9);
}
