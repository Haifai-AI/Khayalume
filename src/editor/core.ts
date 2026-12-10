import {
  ActiveSelection,
  Canvas,
  Circle,
  Color,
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
import { forge } from '../lib/forge';
import { SHAPES, ensureFont, type LineDef, type ShapeDef } from './library';
import { getDesign, putDesign, type PageJson, type SavedDesign } from './store';

// ───────────────────────── Fabric set-up ─────────────────────────
/** What a Pattern Forge shape was made from, so it can be re-tuned later. */
export interface ForgeMeta {
  id: string;
  params: Record<string, number>;
  seed: number;
}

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
    mask?: string;
    forge?: ForgeMeta;
    curve?: number;
  }
  interface SerializedObjectProps {
    id?: string;
    name?: string;
    isBg?: boolean;
    locked?: boolean;
    assetId?: string;
    adj?: ImageAdjust;
    round?: number;
    mask?: string;
    forge?: ForgeMeta;
    curve?: number;
  }
}

FabricObject.customProperties = ['id', 'name', 'isBg', 'locked', 'assetId', 'adj', 'round', 'mask', 'forge', 'curve'];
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

const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0');
/** `#rrggbb`, or `rgba()` when the colour is partly see-through. */
function colorString(r: number, g: number, b: number, a = 1): string {
  return a >= 0.999 ? `#${hex2(r)}${hex2(g)}${hex2(b)}`.toUpperCase() : `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Math.round(a * 100) / 100})`;
}
const rgba = (color: string): [number, number, number, number] => new Color(color).getSource() as [number, number, number, number];
const luminance = ([r, g, b]: number[]) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
const isPaint = (v: unknown): v is string => typeof v === 'string' && v !== '' && v !== 'none' && v !== 'transparent';
const sameColor = (a: string, b: string) => {
  const [x, y] = [rgba(a), rgba(b)];
  return x.every((v, i) => Math.abs(v - y[i]) < (i === 3 ? 0.01 : 1));
};
export const withAlpha = (color: string, alpha: number) => {
  const [r, g, b] = rgba(color);
  return colorString(r, g, b, alpha);
};

type Matrix = [number, number, number, number, number, number];

/** The copies a stroke gets under rotational symmetry, with an optional mirror image of each. */
function symmetryMatrices(folds: number, mirror: boolean, cx: number, cy: number): Matrix[] {
  const out: Matrix[] = [];
  for (let i = 0; i < folds; i++) {
    const a = (i / folds) * Math.PI * 2;
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    const rot: Matrix = [cos, sin, -sin, cos, cx - cx * cos + cy * sin, cy - cx * sin - cy * cos];
    out.push(rot);
    if (mirror) out.push(util.multiplyTransformMatrices(rot, [-1, 0, 0, 1, 2 * cx, 0]) as Matrix);
  }
  return out;
}

/** A pencil that shows every mirrored copy of the stroke while it is being drawn. */
class SymmetryBrush extends PencilBrush {
  folds = 1;
  mirror = false;
  cx = 0;
  cy = 0;
  get symmetric() {
    return this.folds > 1 || this.mirror;
  }
  needsFullRender() {
    return this.symmetric || super.needsFullRender();
  }
  _render(ctx: CanvasRenderingContext2D = this.canvas.contextTop) {
    if (!this.symmetric) return super._render(ctx);
    const v = this.canvas.viewportTransform;
    const inv = util.invertTransform(v);
    for (const m of symmetryMatrices(this.folds, this.mirror, this.cx, this.cy)) {
      ctx.save();
      // Pre-multiplied so that, after the brush applies the viewport itself, the copy lands in page space.
      const t = util.multiplyTransformMatrices(util.multiplyTransformMatrices(v, m), inv);
      ctx.transform(t[0], t[1], t[2], t[3], t[4], t[5]);
      super._render(ctx);
      ctx.restore();
    }
  }
}

export type Fill = string | Gradient<'linear'> | Gradient<'radial'>;

export interface GradientSpec {
  /** Colours spread evenly, or with explicit positions from 0 to 1. */
  stops: (string | { color: string; offset: number })[];
  angle: number;
  radial?: boolean;
}

export function makeGradient(def: GradientSpec): Fill {
  const colorStops = def.stops.map((st, i) =>
    typeof st === 'string' ? { offset: def.stops.length > 1 ? i / (def.stops.length - 1) : 0, color: st } : { offset: st.offset, color: st.color },
  );
  if (def.radial) {
    return new Gradient({ type: 'radial', gradientUnits: 'percentage', coords: { x1: 0.5, y1: 0.5, r1: 0, x2: 0.5, y2: 0.5, r2: 0.72 }, colorStops });
  }
  const a = (def.angle * Math.PI) / 180;
  const dx = Math.sin(a) / 2;
  const dy = -Math.cos(a) / 2;
  return new Gradient({ type: 'linear', gradientUnits: 'percentage', coords: { x1: 0.5 - dx, y1: 0.5 - dy, x2: 0.5 + dx, y2: 0.5 + dy }, colorStops });
}

/** Reads a gradient fill back into the plain description the gradient editor works on. */
export function gradientSpec(fill: unknown): { stops: { color: string; offset: number }[]; angle: number; radial: boolean } | null {
  const g = fill as { type?: string; colorStops?: { offset: number; color: string }[]; coords?: Record<string, number> } | null;
  if (!g || typeof g !== 'object' || !g.colorStops) return null;
  const c = g.coords ?? {};
  const angle = (Math.atan2((c.x2 ?? 1) - (c.x1 ?? 0), -((c.y2 ?? 1) - (c.y1 ?? 0))) * 180) / Math.PI;
  return {
    stops: [...g.colorStops].sort((x, y) => x.offset - y.offset).map((st) => ({ color: st.color, offset: st.offset })),
    angle: Math.round((angle + 360) % 360),
    radial: g.type === 'radial',
  };
}

/** CSS preview of any fill value. */
export function fillCss(fill: unknown): string {
  if (!fill) return 'transparent';
  if (typeof fill === 'string') return fill;
  const g = gradientSpec(fill);
  if (!g) return 'transparent';
  const stops = g.stops.map((st) => `${st.color} ${Math.round(st.offset * 100)}%`).join(', ');
  return g.radial ? `radial-gradient(circle, ${stops})` : `linear-gradient(${g.angle}deg, ${stops})`;
}

export const BLEND_MODES: { id: GlobalCompositeOperation; name: string }[] = [
  { id: 'source-over', name: 'Normal' },
  { id: 'multiply', name: 'Multiply' },
  { id: 'screen', name: 'Screen' },
  { id: 'overlay', name: 'Overlay' },
  { id: 'darken', name: 'Darken' },
  { id: 'lighten', name: 'Lighten' },
  { id: 'color-dodge', name: 'Dodge' },
  { id: 'color-burn', name: 'Burn' },
  { id: 'hard-light', name: 'Hard light' },
  { id: 'soft-light', name: 'Soft light' },
  { id: 'difference', name: 'Difference' },
  { id: 'exclusion', name: 'Exclusion' },
  { id: 'hue', name: 'Hue' },
  { id: 'color', name: 'Colour' },
  { id: 'luminosity', name: 'Luminosity' },
];

/** Shapes an image can be cut to. Ids refer to the shape catalogue. */
export const MASK_IDS = ['circle', 'arch', 'pointed-arch', 'ogee-arch', 'horseshoe', 'window', 'hexagon', 'diamond', 'khatam', 'star', 'heart', 'blob', 'blob-3', 'leaf', 'drop', 'seal', 'flower-8', 'leaf-block', 'd-block', 'bubble-round'];

export function maskPath(id: string): { d: string; box: number } | null {
  if (id === 'circle') return { d: 'M 0 50 A 50 50 0 1 1 100 50 A 50 50 0 1 1 0 50 Z', box: 100 };
  const sh = SHAPES.find((x) => x.id === id);
  return sh?.d ? { d: sh.d, box: sh.box ?? 100 } : null;
}

export type Overlay = 'none' | 'thirds' | 'columns' | 'grid' | 'margins';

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

/**
 * Lay a text box out along an arc. `curve` runs from -100 (a full circle, smiling)
 * to 100 (a full circle, arched); 0 is ordinary straight text.
 */
function bend(t: Textbox) {
  const v = clamp(t.curve ?? 0, -100, 100);
  t.set({ path: undefined, pathStartOffset: 0 });
  if (Math.abs(v) < 1) {
    t.curve = 0;
    t.initDimensions();
    return;
  }
  // Measure the words on one straight line first.
  t.set({ width: 100000 });
  t.initDimensions();
  const textW = Math.max(1, t.calcTextWidth());
  const sweep = Math.min(0.999, Math.abs(v) / 100) * Math.PI * 2;
  // The arc is a hair longer than the line as fabric lays it out (which counts the spacing after
  // the last letter): on an arc that is even slightly short the first letter wraps round to the far end.
  const tail = Math.max(0, (t.fontSize * t.charSpacing) / 1000);
  const r = ((textW + tail) * 1.004 + 2) / sweep;
  const at = (a: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  const big = sweep > Math.PI ? 1 : 0;
  const d =
    v > 0
      ? `M ${at(-Math.PI / 2 - sweep / 2)} A ${r} ${r} 0 ${big} 1 ${at(-Math.PI / 2 + sweep / 2)}`
      : `M ${at(Math.PI / 2 + sweep / 2)} A ${r} ${r} 0 ${big} 0 ${at(Math.PI / 2 - sweep / 2)}`;
  const path = new Path(d, { fill: '', stroke: '', strokeWidth: 0, visible: false });
  t.set({ path, pathStartOffset: tail / 2, pathSide: 'left', pathAlign: 'center' });
  t.initDimensions();
  // The box is the arc plus room for the letters standing on it. Set directly: a text box
  // would otherwise treat a new width as a reason to wrap the line.
  const pad = t.fontSize * 1.5;
  t.width = path.width + pad;
  t.height = path.height + pad;
  t.dirty = true;
}

/** Curved text has to be laid out again whenever it is loaded from JSON. */
function rebend(objects: FabricObject[]) {
  for (const o of objects) {
    if (o instanceof Group) rebend(o.getObjects());
    else if (isText(o) && o.curve) bend(o);
  }
}

const layoutText = (o: FabricObject) => {
  if (!isText(o)) return;
  if (o.curve) bend(o);
  else o.initDimensions();
};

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
  /** Bend the line along an arc: -100 to 100. */
  curve?: number;
  stroke?: string;
  strokeWidth?: number;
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
        stroke: t.stroke ?? null,
        strokeWidth: t.strokeWidth ?? 0,
        paintFirst: 'stroke',
        curve: t.curve ?? 0,
      }),
      text.split('\n')[0].slice(0, 28),
    );
  }
}

export interface Template {
  id: string;
  name: string;
  /** Broad family, used by the filter chips. */
  kind: string;
  tag: string;
  w: number;
  h: number;
  build: (b: Builder) => void;
}

/** A small JPEG of a page. JPEG has no transparency, so a clear page is laid on a checkerboard first. */
function thumbUrl(art: HTMLCanvasElement, clear: boolean, quality: number): string {
  if (!clear) return art.toDataURL('image/jpeg', quality);
  const out = document.createElement('canvas');
  out.width = art.width;
  out.height = art.height;
  const ctx = out.getContext('2d')!;
  const q = Math.max(6, Math.round(out.width / 26));
  for (let y = 0; y < out.height; y += q)
    for (let x = 0; x < out.width; x += q) {
      ctx.fillStyle = (x / q + y / q) % 2 ? '#D9D3C7' : '#F4F0E8';
      ctx.fillRect(x, y, q, q);
    }
  ctx.drawImage(art, 0, 0);
  return out.toDataURL('image/jpeg', quality);
}

const thumbCache = new Map<string, string>();

/** Draws a template off screen at the given width. A template with no page colour comes out clear. */
export async function renderTemplate(t: Template, width: number): Promise<{ art: HTMLCanvasElement; clear: boolean }> {
  const b = new Builder(t.w, t.h);
  t.build(b);
  await Promise.all([...b.fonts].map(ensureFont));
  b.items.forEach(layoutText);
  const sc = new StaticCanvas(undefined, { width: t.w, height: t.h, enableRetinaScaling: false, renderOnAddRemove: false });
  if (b.bg) sc.add(new Rect({ left: t.w / 2, top: t.h / 2, width: t.w, height: t.h, fill: b.bg, strokeWidth: 0 }));
  sc.add(...b.items);
  sc.renderAll();
  const art = sc.toCanvasElement(width / t.w);
  void sc.dispose();
  return { art, clear: !b.bg };
}

/** A picture of a template for the Templates panel. */
export async function templateThumb(t: Template, width = 260): Promise<string> {
  const hit = thumbCache.get(t.id);
  if (hit) return hit;
  const { art, clear } = await renderTemplate(t, width);
  const url = thumbUrl(art, clear, 0.82);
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
  symmetry = { folds: 1, mirror: false };
  overlay: Overlay = 'none';
  picking = false;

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
    this.canvas.freeDrawingBrush = new SymmetryBrush(this.canvas);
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
    // Take away only what this studio put in the host: another studio may already be mounting there.
    const wrap = this.canvas.wrapperEl as HTMLElement | undefined;
    if (wrap) wrap.style.display = 'none';
    void this.canvas.dispose().finally(() => {
      wrap?.remove();
      this.el.remove();
    });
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
    rebend(c.getObjects());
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
    const hollow = !o.fill && !!o.stroke && !o.forge && !isText(o) && !(o instanceof Group) && !(o instanceof Line);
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
    const b = c.freeDrawingBrush as SymmetryBrush;
    b.color = this.brush.color;
    b.width = this.brush.width;
    Object.assign(b, this.symmetry, { cx: this.w / 2, cy: this.h / 2 });
    c.requestRenderAll();
    this.bump();
  }

  /** Mirror drawing: every stroke is repeated `folds` times around the page centre. */
  setSymmetry(folds: number, mirror: boolean) {
    this.symmetry = { folds: clamp(Math.round(folds), 1, 24), mirror };
    if (this.drawing) this.setDrawing(true);
    else this.bump();
  }

  setOverlay(o: Overlay) {
    this.overlay = o;
    this.canvas.requestRenderAll();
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
        if (t.curve) bend(t);
        else t.initDimensions();
        t.setCoords();
      }
      this.commit();
    });

    c.on('path:created', (e) => {
      const path = (e as unknown as { path: FabricObject }).path;
      path.set({ id: uid(), name: 'Drawing', strokeUniform: true });
      const { folds, mirror } = this.symmetry;
      if (folds < 2 && !mirror) return this.commit();
      void this.run(async () => {
        const copies = await Promise.all(
          symmetryMatrices(folds, mirror, this.w / 2, this.h / 2)
            .slice(1)
            .map(async (m) => {
              const copy = await path.clone();
              util.addTransformToObject(copy, m);
              return copy;
            }),
        );
        if (this.dead) return;
        c.remove(path);
        const g = new Group([path, ...copies], { id: uid(), name: 'Mirror drawing' });
        this.applyMeta(g);
        c.add(g);
        c.requestRenderAll();
        this.commit();
      });
    });

    c.on('text:changed', (e) => {
      const t = e.target;
      if (isText(t) && t.curve) bend(t);
      this.bump();
    });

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

    if (this.overlay !== 'none') {
      const { w, h } = this;
      ctx.strokeStyle = 'rgba(64, 190, 255, 0.7)';
      ctx.lineWidth = 1 / z;
      ctx.beginPath();
      const v = (x: number) => (ctx.moveTo(x, 0), ctx.lineTo(x, h));
      const hz = (y: number) => (ctx.moveTo(0, y), ctx.lineTo(w, y));
      if (this.overlay === 'thirds') [1, 2].forEach((k) => (v((w * k) / 3), hz((h * k) / 3)));
      if (this.overlay === 'grid') {
        const step = Math.min(w, h) / 12;
        for (let x = w / 2 % step; x < w; x += step) v(x);
        for (let y = h / 2 % step; y < h; y += step) hz(y);
      }
      if (this.overlay === 'columns') {
        const m = w * 0.06;
        const gut = w * 0.015;
        const col = (w - m * 2 - gut * 11) / 12;
        for (let i = 0; i < 12; i++) {
          const x = m + i * (col + gut);
          ctx.rect(x, 0, col, h);
        }
      }
      if (this.overlay === 'margins') {
        const m = Math.min(w, h) * 0.06;
        ctx.rect(m, m, w - m * 2, h - m * 2);
        v(w / 2);
        hz(h / 2);
      }
      if (this.overlay === 'columns') {
        ctx.fillStyle = 'rgba(64, 190, 255, 0.09)';
        ctx.fill();
      }
      ctx.stroke();
    }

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
    const t = new Textbox((overrides.text as string) ?? p.text, {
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
      default: {
        const k = size / (def.box ?? 100);
        o = def.stroke
          ? new Path(def.d!, { ...common, fill: '', stroke: fill, strokeWidth: Math.max(2, size * 0.035), strokeLineCap: 'round', strokeLineJoin: 'round', scaleX: k, scaleY: k })
          : new Path(def.d!, { ...common, scaleX: k, scaleY: k });
      }
    }
    this.place([o]);
  }

  // ── Pattern Forge ──
  addForge(id: string, params: Record<string, number>, seed: number, color = '#641C34') {
    const def = forge(id);
    const size = Math.min(this.w, this.h) * 0.46;
    const { x, y } = this.spot();
    const paint: Raw =
      def.paint === 'fill'
        ? { fill: color, strokeWidth: 0 }
        : { fill: '', stroke: color, strokeWidth: Math.max(2, size * 0.012), strokeLineJoin: 'round', strokeLineCap: 'round' };
    const o = new Path(def.build(params, seed), {
      left: x,
      top: y,
      scaleX: size / 200,
      scaleY: size / 200,
      strokeUniform: true,
      name: def.name,
      forge: { id, params: { ...params }, seed },
      ...paint,
    });
    this.place([o]);
  }

  /** The selected Forge shape, if exactly one is selected. */
  forged(): (Path & { forge: ForgeMeta }) | null {
    const a = this.active();
    return a instanceof Path && a.forge ? (a as Path & { forge: ForgeMeta }) : null;
  }

  /** Redraw the selected Forge shape from new numbers, in place. */
  reforge(params: Record<string, number>, seed: number, record = true) {
    const o = this.forged();
    if (!o) return;
    const def = forge(o.forge.id);
    o.forge = { id: o.forge.id, params: { ...params }, seed };
    (o as unknown as { _setPath: (d: string, adjust: boolean) => void })._setPath(def.build(params, seed), false);
    o.dirty = true;
    o.setCoords();
    this.canvas.requestRenderAll();
    if (record) this.commit();
    else this.bump();
  }

  /** A small chart from a row of numbers, placed as one group. Ungroup it to edit the parts. */
  async addChart(kind: 'bar' | 'line' | 'donut', values: number[], labels: string[], color = '#641C34') {
    const data = values.filter((v) => Number.isFinite(v)).slice(0, 12);
    if (!data.length) return;
    await ensureFont('Plus Jakarta Sans');
    const W = 600;
    const H = 360;
    const max = Math.max(...data.map(Math.abs), 1e-9);
    const parts: FabricObject[] = [];
    const label = (text: string, x: number, y: number, size = 20, fill = '#3B2A30', weight = 600) =>
      new Textbox(text, { left: x, top: y, originY: 'top', width: 120, fontFamily: 'Plus Jakarta Sans', fontSize: size, fontWeight: weight, fill, textAlign: 'center', strokeWidth: 0 });
    if (kind === 'donut') {
      const total = data.reduce((sum, v) => sum + Math.abs(v), 0) || 1;
      let a = -Math.PI / 2;
      const [ro, ri] = [170, 100];
      data.forEach((v, i) => {
        const sweep = (Math.abs(v) / total) * Math.PI * 2 * 0.9999;
        const b = a + sweep;
        const p = (r: number, t: number) => `${(r * Math.cos(t)).toFixed(2)} ${(r * Math.sin(t)).toFixed(2)}`;
        const big = sweep > Math.PI ? 1 : 0;
        parts.push(
          new Path(`M ${p(ro, a)} A ${ro} ${ro} 0 ${big} 1 ${p(ro, b)} L ${p(ri, b)} A ${ri} ${ri} 0 ${big} 0 ${p(ri, a)} Z`, {
            fill: color,
            opacity: Math.max(0.22, 1 - i * (0.78 / Math.max(1, data.length - 1))),
            stroke: '#FFFFFF',
            strokeWidth: 3,
            strokeUniform: true,
          }),
        );
        a = b;
      });
      // Paths are centred on their own boxes, so put each one back where its arc belongs.
      parts.forEach((part) => {
        const path = part as Path;
        path.set({ left: path.pathOffset.x, top: path.pathOffset.y });
      });
      parts.push(label(`${Math.round(total * 100) / 100}`, 0, -30, 46, '#1A060D', 700));
    } else {
      const slot = W / data.length;
      const y = (v: number) => H - (Math.max(0, v) / max) * (H - 30);
      parts.push(new Line([0, H, W, H], { stroke: '#3B2A30', strokeWidth: 2, strokeUniform: true }));
      if (kind === 'bar') {
        data.forEach((v, i) => {
          const bw = slot * 0.62;
          const top = y(v);
          parts.push(new Rect({ left: slot * (i + 0.5), top: (top + H) / 2, width: bw, height: Math.max(2, H - top), rx: Math.min(10, bw / 4), ry: Math.min(10, bw / 4), fill: color, strokeWidth: 0 }));
        });
      } else {
        const pts = data.map((v, i) => [slot * (i + 0.5), y(v)]);
        const line = new Path(`M ${pts.map((q) => q.join(' ')).join(' L ')}`, { fill: '', stroke: color, strokeWidth: 5, strokeUniform: true, strokeLineJoin: 'round', strokeLineCap: 'round' });
        line.set({ left: line.pathOffset.x, top: line.pathOffset.y });
        parts.push(line);
        pts.forEach(([px, py]) => parts.push(new Circle({ left: px, top: py, radius: 9, fill: '#FFFFFF', stroke: color, strokeWidth: 4, strokeUniform: true })));
      }
      data.forEach((v, i) => {
        parts.push(label(`${v}`, slot * (i + 0.5), y(v) - 34, 20, '#1A060D', 700));
        if (labels[i]) parts.push(label(labels[i], slot * (i + 0.5), H + 12, 18, '#5B4A50', 500));
      });
    }
    parts.forEach((part) => isText(part) && part.initDimensions());
    const g = new Group(parts, { name: kind === 'donut' ? 'Donut chart' : kind === 'bar' ? 'Bar chart' : 'Line chart' });
    const { x, y: cy } = this.spot();
    const k = (this.w * 0.6) / Math.max(g.width, 1);
    g.set({ left: x, top: cy, scaleX: k, scaleY: k });
    this.place([g]);
  }

  /** Soft patches of colour over the page, like light through coloured glass. */
  addAtmosphere(colors: string[], seed: number) {
    const sorted = [...colors].sort((a, b) => luminance(rgba(a)) - luminance(rgba(b)));
    let t = seed * 7919;
    const rand = () => ((t = (t * 16807) % 2147483647) % 10000) / 10000;
    const big = Math.max(this.w, this.h);
    const glows = sorted.slice(1).map((color, i) => {
      const r = big * (0.34 + rand() * 0.3);
      return new Circle({
        left: this.w * (0.1 + rand() * 0.8),
        top: this.h * (0.1 + rand() * 0.8),
        radius: r,
        strokeWidth: 0,
        opacity: i === sorted.length - 2 ? 0.55 : 0.9,
        fill: new Gradient({
          type: 'radial',
          gradientUnits: 'percentage',
          coords: { x1: 0.5, y1: 0.5, r1: 0, x2: 0.5, y2: 0.5, r2: 0.5 },
          colorStops: [
            { offset: 0, color: withAlpha(color, 0.95) },
            { offset: 0.55, color: withAlpha(color, 0.35) },
            { offset: 1, color: withAlpha(color, 0) },
          ],
        }),
      });
    });
    const c = this.canvas;
    const old = this.objects().filter((o) => o.name === 'Atmosphere');
    c.discardActiveObject();
    c.remove(...old);
    const g = new Group(glows, { id: uid(), name: 'Atmosphere', locked: true });
    this.applyMeta(g);
    this.bg.set('fill', sorted[0]);
    c.insertAt(1, g);
    c.requestRenderAll();
    this.commit();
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
      if (isText(o)) {
        if (o.curve) bend(o);
        else o.initDimensions();
      }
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

  /** Rebuild an image's clipping shape from its `mask` or `round` setting. */
  private clipImage(o: FabricImage) {
    const m = o.mask ? maskPath(o.mask) : null;
    if (m) {
      o.clipPath = new Path(m.d, { left: 0, top: 0, scaleX: o.width / m.box, scaleY: o.height / m.box, strokeWidth: 0 });
    } else if (o.round) {
      const r = Math.min(o.width, o.height) * o.round;
      o.clipPath = new Rect({ left: 0, top: 0, width: o.width, height: o.height, rx: r, ry: r, strokeWidth: 0 });
    } else {
      o.clipPath = undefined;
    }
    o.dirty = true;
  }

  private eachImage(fn: (o: FabricImage) => void, record: boolean) {
    this.actives().forEach((o) => o instanceof FabricImage && fn(o));
    this.canvas.requestRenderAll();
    if (record) this.commit();
    else this.bump();
  }

  /** Round the corners of an image: 0 is square, 0.5 is a circle or pill. */
  setImageRound(round: number, record = true) {
    this.eachImage((o) => {
      o.round = round;
      o.mask = undefined;
      this.clipImage(o);
    }, record);
  }

  /** Cut an image to a shape from the catalogue. An empty id removes the mask. */
  setImageMask(id: string) {
    this.eachImage((o) => {
      o.mask = id || undefined;
      if (id) o.round = 0;
      this.clipImage(o);
    }, true);
  }

  /** How much of each edge is trimmed, as fractions of the original picture. */
  imageCrop(o: FabricImage) {
    const { width: W, height: H } = o.getOriginalSize();
    return { l: o.cropX / W, t: o.cropY / H, r: 1 - (o.cropX + o.width) / W, b: 1 - (o.cropY + o.height) / H };
  }

  setImageCrop(patch: Partial<{ l: number; t: number; r: number; b: number }>, record = true) {
    this.eachImage((o) => {
      const { width: W, height: H } = o.getOriginalSize();
      const cur = { ...this.imageCrop(o), ...patch };
      const l = clamp(cur.l, 0, 0.9);
      const t = clamp(cur.t, 0, 0.9);
      const r = clamp(cur.r, 0, 0.95 - l);
      const b = clamp(cur.b, 0, 0.95 - t);
      o.set({ cropX: l * W, cropY: t * H, width: W * (1 - l - r), height: H * (1 - t - b) });
      this.clipImage(o);
      o.setCoords();
    }, record);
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

  // ───────────────────────── Text extras ─────────────────────────
  setCurve(curve: number, record = true) {
    this.actives().forEach((o) => {
      if (!isText(o)) return;
      o.curve = Math.round(curve);
      bend(o);
      o.setCoords();
    });
    this.canvas.requestRenderAll();
    if (record) this.commit();
    else this.bump();
  }

  setCase(mode: 'upper' | 'lower' | 'title') {
    this.actives().forEach((o) => {
      if (!isText(o)) return;
      const text = mode === 'upper' ? o.text.toUpperCase() : mode === 'lower' ? o.text.toLowerCase() : o.text.toLowerCase().replace(/(^|[\s\-“"(])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase());
      o.set('text', text);
      if (o.curve) bend(o);
      else o.initDimensions();
      o.setCoords();
    });
    this.canvas.requestRenderAll();
    this.commit();
  }

  // ───────────────────────── Arranging ─────────────────────────
  /** Exact position and size, as the Inspector shows them: the box around the object, in page pixels. */
  frame(o: FabricObject) {
    const r = o.getBoundingRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), angle: Math.round(((o.angle % 360) + 360) % 360) };
  }

  setFrame(patch: Partial<{ x: number; y: number; w: number; h: number; angle: number }>) {
    const o = this.active();
    if (!o || o.locked) return;
    if (patch.angle !== undefined) o.rotate(patch.angle);
    if (patch.w !== undefined || patch.h !== undefined) {
      const r = o.getBoundingRect();
      const kx = patch.w !== undefined ? Math.max(1, patch.w) / Math.max(1, r.width) : 1;
      const ky = patch.h !== undefined ? Math.max(1, patch.h) / Math.max(1, r.height) : 1;
      if (isText(o)) {
        if (!o.curve) o.set({ width: Math.max(8, o.width * kx) });
        if (patch.h !== undefined) o.set({ fontSize: Math.max(4, o.fontSize * ky) });
        if (o.curve) bend(o);
        else o.initDimensions();
      } else {
        o.set({ scaleX: o.scaleX * kx, scaleY: o.scaleY * ky });
      }
    }
    o.setCoords();
    if (patch.x !== undefined || patch.y !== undefined) {
      const r = o.getBoundingRect();
      o.set({ left: o.left + ((patch.x ?? r.left) - r.left), top: o.top + ((patch.y ?? r.top) - r.top) });
      o.setCoords();
    }
    this.canvas.requestRenderAll();
    this.commit();
  }

  /** Line several selected objects up with each other. */
  alignSelection(dir: AlignDir) {
    const objs = this.actives();
    if (objs.length < 2) return this.align(dir);
    this.canvas.discardActiveObject();
    const rects = objs.map((o) => o.getBoundingRect());
    const L = Math.min(...rects.map((r) => r.left));
    const T = Math.min(...rects.map((r) => r.top));
    const Rr = Math.max(...rects.map((r) => r.left + r.width));
    const Bb = Math.max(...rects.map((r) => r.top + r.height));
    objs.forEach((o, i) => {
      const r = rects[i];
      if (dir === 'left') o.left += L - r.left;
      if (dir === 'center') o.left += (L + Rr) / 2 - (r.left + r.width / 2);
      if (dir === 'right') o.left += Rr - (r.left + r.width);
      if (dir === 'top') o.top += T - r.top;
      if (dir === 'middle') o.top += (T + Bb) / 2 - (r.top + r.height / 2);
      if (dir === 'bottom') o.top += Bb - (r.top + r.height);
      o.setCoords();
    });
    this.select(objs);
    this.commit();
  }

  /** Give three or more selected objects equal gaps. */
  distribute(axis: 'x' | 'y') {
    const objs = this.actives();
    if (objs.length < 3) return;
    this.canvas.discardActiveObject();
    const items = objs.map((o) => ({ o, r: o.getBoundingRect() })).sort((a, b) => (axis === 'x' ? a.r.left - b.r.left : a.r.top - b.r.top));
    const size = (r: { width: number; height: number }) => (axis === 'x' ? r.width : r.height);
    const start = axis === 'x' ? items[0].r.left : items[0].r.top;
    const last = items[items.length - 1].r;
    const end = axis === 'x' ? last.left + last.width : last.top + last.height;
    const gap = (end - start - items.reduce((sum, it) => sum + size(it.r), 0)) / (items.length - 1);
    let at = start;
    items.forEach(({ o, r }) => {
      if (axis === 'x') o.left += at - r.left;
      else o.top += at - r.top;
      o.setCoords();
      at += size(r) + gap;
    });
    this.select(objs);
    this.commit();
  }

  /** Turn the selection into a grid or a ring of copies, grouped. */
  async repeat(opts: { kind: 'grid'; cols: number; rows: number; gap: number } | { kind: 'ring'; count: number; radius: number; spin: boolean }) {
    if (this.active() instanceof ActiveSelection) this.group();
    const src = this.active();
    if (!src || src.locked) return;
    const c = this.canvas;
    const at = c.getObjects().indexOf(src);
    const box = src.getBoundingRect();
    const [cx, cy] = [box.left + box.width / 2, box.top + box.height / 2];
    const spots: { x: number; y: number; angle: number }[] = [];
    if (opts.kind === 'grid') {
      const cols = clamp(Math.round(opts.cols), 1, 20);
      const rows = clamp(Math.round(opts.rows), 1, 20);
      const [sx, sy] = [box.width * (1 + opts.gap), box.height * (1 + opts.gap)];
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) spots.push({ x: cx + (q - (cols - 1) / 2) * sx, y: cy + (r - (rows - 1) / 2) * sy, angle: 0 });
    } else {
      const n = clamp(Math.round(opts.count), 2, 60);
      const rad = Math.min(this.w, this.h) * opts.radius;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        spots.push({ x: cx + rad * Math.cos(a), y: cy + rad * Math.sin(a), angle: opts.spin ? (i / n) * 360 : 0 });
      }
    }
    c.discardActiveObject();
    const copies = await this.clones(spots.map(() => src));
    copies.forEach((o, i) => {
      o.set({ left: o.left + (spots[i].x - cx), top: o.top + (spots[i].y - cy) });
      if (spots[i].angle) o.rotate(o.angle + spots[i].angle);
    });
    c.remove(src);
    const g = new Group(copies, { id: uid(), name: opts.kind === 'grid' ? 'Grid of copies' : 'Ring of copies' });
    this.applyMeta(g);
    c.insertAt(Math.max(1, at), g);
    this.select([g]);
    this.commit();
  }

  // ───────────────────────── Colour tools ─────────────────────────
  /** Every paint on the page, visited with a setter, including gradient stops and the background. */
  private eachPaint(visit: (color: string, set: (next: string) => void) => void) {
    const paintOf = (o: FabricObject, key: 'fill' | 'stroke') => {
      const v = o[key] as unknown;
      if (isPaint(v)) {
        visit(v, (next) => {
          o.set(key, next);
          o.dirty = true;
        });
      } else if (v && typeof v === 'object' && Array.isArray((v as Gradient<'linear'>).colorStops)) {
        (v as Gradient<'linear'>).colorStops.forEach((st) =>
          visit(st.color, (next) => {
            st.color = next;
            o.dirty = true;
          }),
        );
      }
    };
    const each = (o: FabricObject) => {
      if (o instanceof Group) {
        o.getObjects().forEach(each);
        o.dirty = true;
        return;
      }
      if (o instanceof FabricImage) return;
      paintOf(o, 'fill');
      if ((o.strokeWidth ?? 0) > 0) paintOf(o, 'stroke');
    };
    this.canvas.getObjects().forEach(each);
  }

  /** The colours this page uses, most used first. */
  docColors(limit = 16): string[] {
    const count = new Map<string, number>();
    this.eachPaint((color) => {
      const [r, g, b, a] = rgba(color);
      if (a < 0.05) return;
      const key = colorString(r, g, b, 1);
      count.set(key, (count.get(key) ?? 0) + 1);
    });
    return [...count.entries()].sort((x, y) => y[1] - x[1]).slice(0, limit).map(([c]) => c);
  }

  /** Swap one colour for another everywhere on this page. */
  replaceColor(from: string, to: string) {
    const [tr, tg, tb] = rgba(to);
    let n = 0;
    this.eachPaint((color, set) => {
      const [r, g, b, a] = rgba(color);
      if (!sameColor(colorString(r, g, b, 1), from)) return;
      set(colorString(tr, tg, tb, a));
      n++;
    });
    this.canvas.requestRenderAll();
    if (n) this.commit();
    return n;
  }

  /** Recolour the page with a five-colour mood: darks stay dark, lights stay light. */
  applyMood(colors: string[]) {
    const mood = [...colors].sort((a, b) => luminance(rgba(a)) - luminance(rgba(b)));
    const lums: number[] = [];
    this.eachPaint((color) => lums.push(luminance(rgba(color))));
    if (!lums.length) return;
    const lo = Math.min(...lums);
    const span = Math.max(...lums) - lo || 1;
    this.eachPaint((color, set) => {
      const src = rgba(color);
      const pick = rgba(mood[Math.round(((luminance(src) - lo) / span) * (mood.length - 1))]);
      set(colorString(pick[0], pick[1], pick[2], src[3]));
    });
    this.canvas.requestRenderAll();
    this.commit();
  }

  /**
   * Eyedropper: the next press on the stage picks the colour under it.
   * Resolves with null if Escape is pressed or the spot is empty.
   */
  pickColor(): Promise<string | null> {
    if (this.picking) return Promise.resolve(null);
    const c = this.canvas;
    const h = this.host;
    const el = c.lowerCanvasEl;
    const cursors = { d: c.defaultCursor, h: c.hoverCursor, m: c.moveCursor };
    return new Promise((resolve) => {
      let result: string | null = null;
      const opts = { capture: true, passive: false } as const;
      const finish = () => {
        ['pointerdown', 'mousedown', 'touchstart'].forEach((t) => h.removeEventListener(t, down, opts));
        window.removeEventListener('pointerup', up, true);
        window.removeEventListener('keydown', key, true);
        Object.assign(c, { defaultCursor: cursors.d, hoverCursor: cursors.h, moveCursor: cursors.m });
        c.setCursor(cursors.d);
        this.picking = false;
        this.bump();
        resolve(result);
      };
      // Fabric never sees this press, so the selection on the page is left alone.
      const down = (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type !== 'pointerdown') return;
        const pe = e as PointerEvent;
        const r = el.getBoundingClientRect();
        const k = el.width / r.width;
        const px = el.getContext('2d')!.getImageData(Math.floor((pe.clientX - r.left) * k), Math.floor((pe.clientY - r.top) * k), 1, 1).data;
        result = px[3] > 8 ? colorString(px[0], px[1], px[2], 1) : null;
      };
      const up = () => window.setTimeout(finish, 80);
      const key = (e: KeyboardEvent) => {
        if (e.key !== 'Escape') return;
        e.stopPropagation();
        finish();
      };
      ['pointerdown', 'mousedown', 'touchstart'].forEach((t) => h.addEventListener(t, down, opts));
      window.addEventListener('pointerup', up, true);
      window.addEventListener('keydown', key, true);
      Object.assign(c, { defaultCursor: 'crosshair', hoverCursor: 'crosshair', moveCursor: 'crosshair' });
      c.setCursor('crosshair');
      this.picking = true;
      this.bump();
    });
  }

  // ───────────────────────── Batch pages ─────────────────────────
  /** Names written in curly brackets in this page's text, such as {name} or {date}. */
  placeholders(): string[] {
    const found = new Set<string>();
    const each = (o: FabricObject) => {
      if (o instanceof Group) return o.getObjects().forEach(each);
      if (isText(o)) for (const m of o.text.matchAll(/\{([^{}\n]{1,40})\}/g)) found.add(m[1].trim());
    };
    this.canvas.getObjects().forEach(each);
    return [...found];
  }

  /** One new page per row, with each {placeholder} replaced by that row's value. */
  batchPages(rows: Record<string, string>[]) {
    return this.run(async () => {
      if (!rows.length) return 0;
      this.stash();
      const made = rows.slice(0, 200).map((row) => {
        const json = structuredClone(this.page.json);
        const lookup = new Map(Object.entries(row).map(([k, v]) => [k.trim().toLowerCase(), v]));
        walk(json.objects as Raw[], (o) => {
          if (typeof o.text !== 'string' || !o.text.includes('{')) return;
          o.text = o.text.replace(/\{([^{}\n]{1,40})\}/g, (m: string, key: string) => lookup.get(key.trim().toLowerCase()) ?? m);
          delete o.styles; // per-letter styling would no longer line up with the new words
        });
        return { id: uid(), json, thumb: '', undo: [JSON.stringify(json)], redo: [] } as Page;
      });
      this.pages.splice(this.pageIndex + 1, 0, ...made);
      this.refreshThumbs();
      this.touch();
      return made.length;
    });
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
      layoutText(o);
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
      return thumbUrl(el, !this.background, 0.72);
    } catch {
      return this.page?.thumb ?? '';
    }
  }

  private refreshThumbs() {
    void this.run(async () => {
      for (let i = 0; i < this.pages.length; i++) {
        if (this.dead) return;
        if (i === this.pageIndex) this.pages[i].thumb = this.thumbNow();
        else if (!this.pages[i].thumb) {
          const clear = !this.pages[i].json.objects.find((o) => o.isBg)?.fill;
          this.pages[i].thumb = thumbUrl(await this.renderPage(i, 240 / this.w), clear, 0.72);
        }
      }
      this.bump();
    });
  }

  /** Render any page at any scale on an off-screen canvas. `transparent` leaves the page colour out. */
  async renderPage(i: number, scale: number, opts: { transparent?: boolean } = {}): Promise<HTMLCanvasElement> {
    const json = i === this.pageIndex ? this.snapshot() : this.pages[i].json;
    const data = this.expand(json);
    if (opts.transparent) data.objects = data.objects.filter((o) => !o.isBg);
    await Promise.all(fontsIn(data.objects).map(ensureFont));
    const sc = new StaticCanvas(undefined, { width: this.w, height: this.h, enableRetinaScaling: false, renderOnAddRemove: false });
    await sc.loadFromJSON(data);
    rebend(sc.getObjects());
    sc.renderAll();
    const out = sc.toCanvasElement(scale);
    void sc.dispose();
    return out;
  }

  /** Only what is selected, trimmed to its own edges, on a transparent background. */
  async renderSelection(scale: number): Promise<HTMLCanvasElement | null> {
    const objs = this.actives();
    if (!objs.length) return null;
    const ids = new Set(objs.map((o) => o.id));
    const rects = objs.map((o) => {
      const r = o.getBoundingRect();
      const sh = o.shadow;
      const pad = sh ? sh.blur * 2 + Math.max(Math.abs(sh.offsetX), Math.abs(sh.offsetY)) : 0;
      return { l: r.left - pad, t: r.top - pad, r: r.left + r.width + pad, b: r.top + r.height + pad };
    });
    const L = Math.floor(Math.min(...rects.map((r) => r.l)));
    const T = Math.floor(Math.min(...rects.map((r) => r.t)));
    const W = Math.ceil(Math.max(...rects.map((r) => r.r))) - L;
    const H = Math.ceil(Math.max(...rects.map((r) => r.b))) - T;
    const data = this.expand(this.snapshot());
    data.objects = data.objects.filter((o) => ids.has(o.id));
    const sc = new StaticCanvas(undefined, { width: this.w, height: this.h, enableRetinaScaling: false, renderOnAddRemove: false });
    await sc.loadFromJSON(data);
    rebend(sc.getObjects());
    sc.renderAll();
    const out = sc.toCanvasElement(scale, { left: L, top: T, width: Math.max(1, W), height: Math.max(1, H) });
    void sc.dispose();
    return out;
  }

  async pageSvg(i: number): Promise<string> {
    const json = i === this.pageIndex ? this.snapshot() : this.pages[i].json;
    const sc = new StaticCanvas(undefined, { width: this.w, height: this.h, enableRetinaScaling: false, renderOnAddRemove: false });
    await sc.loadFromJSON(this.expand(json));
    rebend(sc.getObjects());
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
