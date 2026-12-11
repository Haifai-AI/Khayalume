import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ClipboardCopy,
  CopyPlus,
  Download,
  FileJson,
  FilePlus2,
  FolderOpen,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  LoaderCircle,
  Maximize,
  Menu,
  Orbit,
  PaintBucket,
  Pencil,
  Plus,
  Redo2,
  Ruler,
  Search,
  Shapes,
  Table2,
  Trash2,
  Type,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from 'lucide-react';
import { LogoMark } from '../components/Atmosphere';
import { ThemeSwitch } from '../components/ThemeSwitch';
import { setTheme } from '../lib/theme';
import { Studio, type Template } from './core';
import { defaults, FORGE } from '../lib/forge';
import { SHAPES, SIZES } from './library';
import { PANEL_TITLES, Panel, TemplateTile, useTemplateFilter, type PanelId } from './Panels';
import { deleteDesign, lastDesignId, listDesigns, type DesignMeta } from './store';
import { DISCIPLINE_TEMPLATE, TEMPLATES } from './templates';
import { Toolbar } from './Toolbar';
import { Divider, IconBtn, Label, Popover, Range, StudioContext, Switch, Toast } from './ui';
import { zip } from './zip';

const RAIL: { id: PanelId; Icon: LucideIcon }[] = [
  { id: 'templates', Icon: LayoutTemplate },
  { id: 'elements', Icon: Shapes },
  { id: 'forge', Icon: Orbit },
  { id: 'text', Icon: Type },
  { id: 'uploads', Icon: ImageIcon },
  { id: 'draw', Icon: Pencil },
  { id: 'background', Icon: PaintBucket },
  { id: 'layers', Icon: Layers },
  { id: 'batch', Icon: Table2 },
];

/** Browsers refuse canvases beyond roughly this many pixels (the limit on iPad Safari). */
const MAX_PIXELS = 16_000_000;

type Format = 'png' | 'jpg' | 'webp' | 'pdf' | 'svg';

interface ExportOpts {
  format: Format;
  scale: number;
  all: boolean;
  /** Leave the page colour out (PNG and WebP only). */
  transparent: boolean;
  /** Only the selected objects, trimmed to their own edges. */
  selection: boolean;
  /** 0.4 to 1, for JPG and WebP. */
  quality: number;
}

const slug = (name: string) => name.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').toLowerCase() || 'design';

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

const toBlob = (c: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('The page is too large to export at this size'))), type, quality));

/** JPEG and PDF have no transparency: put the page on white first. */
function onWhite(c: HTMLCanvasElement): HTMLCanvasElement {
  const out = document.createElement('canvas');
  out.width = c.width;
  out.height = c.height;
  const ctx = out.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.drawImage(c, 0, 0);
  return out;
}

/** Encode a canvas. Browsers that cannot write WebP hand back a PNG, so the extension follows the real type. */
async function encode(c: HTMLCanvasElement, format: Format, quality: number): Promise<{ blob: Blob; ext: string }> {
  if (format === 'jpg') return { blob: await toBlob(onWhite(c), 'image/jpeg', quality), ext: 'jpg' };
  if (format === 'webp') {
    const blob = await toBlob(c, 'image/webp', quality);
    return { blob, ext: blob.type === 'image/webp' ? 'webp' : 'png' };
  }
  return { blob: await toBlob(c, 'image/png'), ext: 'png' };
}

/** Returns a note for the person when the result differs from what they asked for. */
async function exportDesign(studio: Studio, o: ExportOpts): Promise<string | void> {
  const base = slug(studio.name);
  const { w, h } = studio;

  if (o.selection) {
    const c = await studio.renderSelection(o.scale);
    if (!c) throw new Error('Select something first');
    const { blob, ext } = await encode(c, o.format === 'jpg' || o.format === 'webp' ? o.format : 'png', o.quality);
    return download(blob, `${base}-selection.${ext}`);
  }

  const pages = o.all ? studio.pages.map((_, i) => i) : [studio.pageIndex];

  if (o.format === 'pdf') {
    const { jsPDF } = await import('jspdf');
    const orientation = w > h ? 'landscape' : 'portrait';
    const pdf = new jsPDF({ unit: 'px', format: [w, h], orientation, hotfixes: ['px_scaling'], compress: true });
    const s = Math.min(2, Math.sqrt(MAX_PIXELS / (w * h)));
    for (const [n, i] of pages.entries()) {
      if (n) pdf.addPage([w, h], orientation);
      const c = onWhite(await studio.renderPage(i, s));
      pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, w, h, undefined, 'FAST');
    }
    return download(pdf.output('blob'), `${base}.pdf`);
  }

  const files: { name: string; blob: Blob }[] = [];
  let fellBack = false;
  for (const i of pages) {
    const suffix = pages.length > 1 ? `-${String(i + 1).padStart(2, '0')}` : '';
    if (o.format === 'svg') {
      files.push({ name: `${base}${suffix}.svg`, blob: new Blob([await studio.pageSvg(i)], { type: 'image/svg+xml' }) });
    } else {
      const c = await studio.renderPage(i, o.scale, { transparent: o.transparent && o.format !== 'jpg' });
      const { blob, ext } = await encode(c, o.format, o.quality);
      if (ext !== o.format) fellBack = true;
      files.push({ name: `${base}${suffix}.${ext}`, blob });
    }
  }
  if (files.length === 1) download(files[0].blob, files[0].name);
  else download(await zip(files), `${base}.zip`);
  if (fellBack) return 'This browser cannot write WebP, so you got a PNG';
}

/** Put the page, or the selection, on the clipboard as a PNG. */
function copyImage(studio: Studio, selection: boolean, transparent: boolean): Promise<void> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') return Promise.reject(new Error('This browser cannot copy images'));
  // Safari only allows the write if it starts inside the tap, so the image is handed over as a promise.
  const png = (async () => {
    const scale = Math.min(1, Math.sqrt(MAX_PIXELS / (studio.w * studio.h)));
    const c = selection ? await studio.renderSelection(scale) : await studio.renderPage(studio.pageIndex, scale, { transparent });
    if (!c) throw new Error('Select something first');
    return toBlob(c, 'image/png');
  })();
  return navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
}

// ───────────────────────── Export menu ─────────────────────────
const FORMAT_INFO: Record<Format, string> = {
  png: 'Sharp edges and real transparency. The safe choice.',
  jpg: 'Small files for photos. No transparency: clear areas turn white.',
  webp: 'Smaller than PNG and keeps transparency. Good for websites.',
  pdf: 'For printing. Every page goes into one file.',
  svg: 'Stays sharp at any size. Fonts have to be installed where it is opened, and blend modes and curved text may not survive.',
};

function ExportMenu({ studio, notify }: { studio: Studio; notify: (m: string) => void }) {
  const [format, setFormat] = useState<Format>('png');
  const [scale, setScale] = useState(1);
  const [all, setAll] = useState(false);
  const [transparent, setTransparent] = useState(false);
  const [selection, setSelection] = useState(false);
  const [quality, setQuality] = useState(90);
  const [busy, setBusy] = useState(false);
  const many = studio.pages.length > 1;
  const hasSelection = studio.actives().length > 0;
  const scales = [1, 2, 3, 4].filter((s) => s === 1 || studio.w * studio.h * s * s <= MAX_PIXELS);
  const useScale = scales.includes(scale) ? scale : 1;
  const raster = format === 'png' || format === 'jpg' || format === 'webp';
  const alpha = format === 'png' || format === 'webp';
  const onlySelection = selection && hasSelection && raster;
  // A page with no colour is already transparent: say so rather than offer a switch that does nothing.
  const bare = !studio.background;

  const run = async (close: () => void) => {
    setBusy(true);
    try {
      const note = await exportDesign(studio, {
        format,
        scale: useScale,
        all: format === 'pdf' ? many : all && many && !onlySelection,
        transparent: transparent || bare,
        selection: onlySelection,
        quality: quality / 100,
      });
      notify(note ?? 'Download started');
      close();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setBusy(false);
    }
  };
  const copy = (close: () => void) => {
    copyImage(studio, onlySelection, transparent || bare).then(
      () => {
        notify(onlySelection ? 'Selection copied' : 'Page copied');
        close();
      },
      (err: unknown) => notify(err instanceof Error && err.message ? err.message : 'Could not copy'),
    );
  };

  return (
    <Popover
      label="Export"
      width={316}
      buttonClass="btn-main !text-paper px-3.5 font-semibold hover:!bg-transparent"
      button={
        <>
          <Download className="size-4" />
          <span className="hidden sm:inline">Export</span>
        </>
      }
    >
      {(close) => (
        <>
          <Label>File type</Label>
          <div className="grid grid-cols-5 gap-1.5">
            {(['png', 'jpg', 'webp', 'pdf', 'svg'] as Format[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={format === f}
                onClick={() => setFormat(f)}
                className={`rounded-lg border py-2 text-[11px] font-semibold uppercase ${format === f ? 'border-accent bg-accent/20 text-accent-hi' : 'border-accent/20 hover:bg-ink/10'}`}
              >
                {f}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-snug text-ink/65">{FORMAT_INFO[format]}</p>
          {raster && (
            <>
              <div className="mt-3">
                <Label>Size</Label>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {scales.map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={useScale === s}
                    onClick={() => setScale(s)}
                    className={`rounded-lg border px-1 py-2 text-center text-xs ${useScale === s ? 'border-accent bg-accent/20 text-accent-hi' : 'border-accent/20 hover:bg-ink/10'}`}
                  >
                    <span className="block font-semibold">{s}×</span>
                    <span className="block text-[9px] text-ink/65">
                      {studio.w * s}×{studio.h * s}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
          {(format === 'jpg' || format === 'webp') && (
            <div className="mt-3">
              <Range label="Quality" value={quality} min={40} max={100} step={1} onChange={setQuality} format={(v) => `${v}%`} />
            </div>
          )}
          <div className="mt-3 space-y-2.5">
            {alpha && !onlySelection && (bare ? <p className="text-[11px] leading-snug text-ink/60">This page has no colour, so the file comes out transparent.</p> : <Switch label="Transparent background" checked={transparent} onChange={setTransparent} />)}
            {raster && <Switch label={hasSelection ? 'Only what I have selected' : 'Only what I have selected (nothing is)'} checked={onlySelection} onChange={(v) => (hasSelection ? setSelection(v) : notify('Select something on the page first'))} />}
            {many && format !== 'pdf' && !onlySelection && <Switch label={`All ${studio.pages.length} pages, zipped`} checked={all} onChange={setAll} />}
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" disabled={busy} onClick={() => void run(close)} className="btn-main flex h-10 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-60">
              {busy ? <LoaderCircle className="spin-slow size-4" /> : <Download className="size-4" />}
              {busy ? 'Preparing…' : 'Download'}
            </button>
            {raster && (
              <button type="button" onClick={() => copy(close)} title="Copy as an image" aria-label="Copy as an image" className="grid h-10 w-11 shrink-0 place-items-center rounded-xl border border-accent/30 text-ink/85 hover:bg-ink/10">
                <ClipboardCopy className="size-4" />
              </button>
            )}
          </div>
        </>
      )}
    </Popover>
  );
}

// ───────────────────────── Quick find ─────────────────────────
interface Command {
  label: string;
  hint: string;
  run: () => void;
}

function QuickFind({ studio, onClose, openPanel, openStart, notify }: { studio: Studio; onClose: () => void; openPanel: (id: PanelId) => void; openStart: () => void; notify: (m: string) => void }) {
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(() => {
    const act = (label: string, run: () => void, hint = 'Do'): Command => ({ label, hint, run });
    return [
      act('Add a heading', () => void studio.addText('heading')),
      act('Add a subheading', () => void studio.addText('subheading')),
      act('Add body text', () => void studio.addText('body')),
      act('Add a page', () => void studio.addPage()),
      act('Duplicate this page', () => void studio.duplicatePage()),
      act('Make the page transparent', () => studio.setBackground('')),
      act('Give the page a white background', () => studio.setBackground('#FFFFFF')),
      act('Show guides: thirds', () => studio.setOverlay('thirds')),
      act('Show guides: columns', () => studio.setOverlay('columns')),
      act('Show guides: grid', () => studio.setOverlay('grid')),
      act('Show guides: margins', () => studio.setOverlay('margins')),
      act('Hide guides', () => studio.setOverlay('none')),
      act('Make the editor white', () => setTheme('light')),
      act('Make the editor black', () => setTheme('dark')),
      act('Pick a colour from the page', () => void studio.pickColor().then((c) => c && void navigator.clipboard?.writeText(c).then(() => notify(`${c} copied`), () => notify(c)))),
      act('Select everything', () => studio.selectAll()),
      act('Group the selection', () => studio.group()),
      act('Ungroup', () => studio.ungroup()),
      act('Duplicate the selection', () => void studio.duplicate()),
      act('Lock or unlock the selection', () => studio.toggleLock()),
      act('Flip left to right', () => studio.flip('x')),
      act('Flip top to bottom', () => studio.flip('y')),
      act('Bring to the front', () => studio.order('front')),
      act('Send to the back', () => studio.order('back')),
      act('Fit the page to the screen', () => studio.fit()),
      act('Zoom to 100%', () => studio.setZoom(1)),
      act('Undo', () => void studio.undo()),
      act('Redo', () => void studio.redo()),
      act('Save now', () => void studio.save().then((ok) => notify(ok ? 'Saved in this browser' : 'Could not save: storage is unavailable'))),
      act('New design', openStart),
      ...(Object.keys(PANEL_TITLES) as PanelId[]).map((id) => act(`Open ${PANEL_TITLES[id]}`, () => openPanel(id), 'Panel')),
      ...SHAPES.map((d) => act(d.name, () => studio.addShape(d), 'Shape')),
      ...FORGE.map((f) => act(f.name, () => studio.addForge(f.id, defaults(f), 1 + Math.floor(Math.random() * 9999)), 'Pattern')),
      ...TEMPLATES.map((t) => act(t.name, () => void studio.applyTemplate(t), 'Template')),
    ];
  }, [studio, openPanel, openStart, notify]);

  const needle = q.trim().toLowerCase();
  const found = useMemo(() => {
    if (!needle) return commands.slice(0, 40);
    const words = needle.split(/\s+/);
    const hay = (c: Command) => `${c.label} ${c.hint}`.toLowerCase();
    return commands
      .filter((c) => words.every((w) => hay(c).includes(w)))
      .sort((a, b) => Number(b.label.toLowerCase().startsWith(needle)) - Number(a.label.toLowerCase().startsWith(needle)))
      .slice(0, 60);
  }, [commands, needle]);
  const cur = Math.min(at, Math.max(0, found.length - 1));

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [cur]);

  const pick = (c?: Command) => {
    if (!c) return;
    onClose();
    c.run();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-paper/70 p-3 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Quick find" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-[520px] overflow-hidden rounded-2xl border border-accent/30 bg-raised shadow-2xl">
        <label className="flex items-center gap-2.5 border-b border-accent/15 px-4">
          <Search className="size-4 shrink-0 text-accent" />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAt(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') (e.preventDefault(), setAt(Math.min(found.length - 1, cur + 1)));
              else if (e.key === 'ArrowUp') (e.preventDefault(), setAt(Math.max(0, cur - 1)));
              else if (e.key === 'Enter') pick(found[cur]);
              else if (e.key === 'Escape') onClose();
            }}
            placeholder="Type what you want: “hexagon”, “transparent”, “menu”…"
            aria-label="Find a tool, a shape or a template"
            className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-ink !outline-none placeholder:text-ink/65"
          />
        </label>
        <ul ref={listRef} role="listbox" aria-label="Results" className="ed-scroll max-h-[46vh] overflow-y-auto p-1.5">
          {!found.length && <li className="px-3 py-6 text-center text-sm text-ink/65">Nothing by that name.</li>}
          {found.map((c, i) => (
            <li key={`${c.hint}-${c.label}-${i}`} role="option" aria-selected={i === cur}>
              <button type="button" onClick={() => pick(c)} onPointerMove={() => setAt(i)} className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[13px] ${i === cur ? 'bg-accent/20 text-ink' : 'text-ink/85'}`}>
                <span className="truncate">{c.label}</span>
                <span className="shrink-0 text-[10px] uppercase tracking-[0.14em] text-ink/65">{c.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ───────────────────────── Resize menu ─────────────────────────
function ResizeMenu({ studio, notify }: { studio: Studio; notify: (m: string) => void }) {
  const [w, setW] = useState(studio.w);
  const [h, setH] = useState(studio.h);
  const apply = (nw: number, nh: number, close: () => void) => {
    if (!(nw >= 40 && nh >= 40)) return notify('Sizes start at 40 px');
    void studio.resize(nw, nh);
    notify(`Resized to ${Math.round(nw)} × ${Math.round(nh)}`);
    close();
  };
  return (
    <Popover
      label="Resize design"
      width={290}
      onOpen={() => {
        setW(studio.w);
        setH(studio.h);
      }}
      button={
        <>
          <Ruler className="size-4" />
          <span className="hidden lg:inline">Resize</span>
        </>
      }
    >
      {(close) => (
        <>
          <Label>Custom size (px)</Label>
          <div className="flex items-center gap-2">
            <input aria-label="Width" type="number" min={40} max={8000} value={w} onChange={(e) => setW(+e.target.value)} className="ed-input h-9 w-full" />
            <span className="text-ink/60">×</span>
            <input aria-label="Height" type="number" min={40} max={8000} value={h} onChange={(e) => setH(+e.target.value)} className="ed-input h-9 w-full" />
            <button type="button" onClick={() => apply(w, h, close)} className="btn-main h-9 shrink-0 rounded-lg px-3 text-xs font-semibold">
              Apply
            </button>
          </div>
          <div className="mt-3">
            <Label>Presets</Label>
          </div>
          <ul>
            {SIZES.map((s) => (
              <li key={s.name}>
                <button type="button" onClick={() => apply(s.w, s.h, close)} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] hover:bg-ink/10">
                  {s.name}
                  <span className="font-mono text-[11px] text-ink/60">
                    {s.w} × {s.h}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-ink/60">Everything is scaled to fit and centred. Resizing clears the undo history.</p>
        </>
      )}
    </Popover>
  );
}

// ───────────────────────── Start screen ─────────────────────────
function StartDialog({ studio, onClose, notify }: { studio: Studio; onClose: () => void; notify: (m: string) => void }) {
  const [recent, setRecent] = useState<DesignMeta[]>([]);
  const [w, setW] = useState(1080);
  const [h, setH] = useState(1080);
  const fileRef = useRef<HTMLInputElement>(null);
  const { list, controls } = useTemplateFilter();

  useEffect(() => {
    void listDesigns().then((all) => setRecent(all.filter((d) => d.id !== studio.id)));
  }, [studio]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  const blank = (bw: number, bh: number, name?: string) => {
    if (!(bw >= 40 && bh >= 40)) return notify('Sizes start at 40 px');
    void studio.newDesign(bw, bh, name);
    onClose();
  };
  const fromTemplate = (t: Template) => {
    void studio.newDesign(t.w, t.h, t.name, t);
    onClose();
  };
  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      await studio.importProject(await file.text());
      notify('Project opened');
      onClose();
    } catch {
      notify('That is not a Khayalume project file');
    }
  };

  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-paper/80 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Create a design" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ed-scroll relative max-h-full w-full max-w-[980px] overflow-y-auto rounded-3xl border border-accent/25 bg-raised p-5 shadow-2xl sm:p-8">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-ink/70 hover:bg-ink/10 hover:text-ink">
          <X className="size-5" />
        </button>
        <h2 className="font-display text-[2rem] font-semibold leading-tight text-ink sm:text-[2.4rem]">
          Start <span className="accent-text italic">something</span>
        </h2>
        <p className="mt-1 text-sm text-ink/60">Choose a size, or borrow a layout and change everything in it. Neither choice is final.</p>

        <div className="mt-6">
          <Label>An empty page</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {SIZES.map((s) => (
              <button key={s.name} type="button" onClick={() => blank(s.w, s.h, `Untitled ${s.name.toLowerCase()}`)} className="flex items-center gap-3 rounded-xl border border-accent/15 bg-ink/[0.04] p-2.5 text-left hover:border-accent/60 hover:bg-ink/10">
                <span className="grid size-10 shrink-0 place-items-center">
                  <span className="block rounded-[3px] border border-accent/70 bg-accent/15" style={{ width: s.w >= s.h ? 36 : (36 * s.w) / s.h, height: s.h >= s.w ? 36 : (36 * s.h) / s.w }} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ink">{s.name}</span>
                  <span className="block truncate font-mono text-[10px] text-ink/60">
                    {s.w} × {s.h}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink/60">Custom size</span>
            <input aria-label="Custom width" type="number" min={40} max={8000} value={w} onChange={(e) => setW(+e.target.value)} className="ed-input h-9 w-24" />
            <span className="text-ink/60">×</span>
            <input aria-label="Custom height" type="number" min={40} max={8000} value={h} onChange={(e) => setH(+e.target.value)} className="ed-input h-9 w-24" />
            <button type="button" onClick={() => blank(w, h)} className="btn-main h-9 rounded-lg px-4 text-xs font-semibold">
              Create
            </button>
            <input ref={fileRef} type="file" accept=".json,.khayalume,application/json" hidden onChange={(e) => void importFile(e.target.files?.[0])} />
            <button type="button" onClick={() => fileRef.current?.click()} className="ml-auto flex h-9 items-center gap-2 rounded-lg border border-accent/25 px-3 text-xs text-ink/85 hover:bg-ink/10">
              <FolderOpen className="size-4 text-accent" /> Open a project file
            </button>
          </div>
        </div>

        {recent.length > 0 && (
          <div className="mt-7">
            <Label>Carry on with</Label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {recent.slice(0, 10).map((d) => (
                <div key={d.id} className="group relative">
                  <button
                    type="button"
                    onClick={() => {
                      void studio.open(d.id);
                      onClose();
                    }}
                    className="block w-full text-left"
                  >
                    <span className="grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-xl border border-accent/20 bg-paper/60 p-2 group-hover:border-accent">
                      {d.thumb && <img src={d.thumb} alt="" className="max-h-full max-w-full rounded-sm object-contain" draggable={false} />}
                    </span>
                    <span className="mt-1.5 block truncate text-xs font-medium text-ink/90">{d.name}</span>
                    <span className="block text-[11px] text-ink/60">
                      {new Date(d.updatedAt).toLocaleDateString()} · {d.pages} page{d.pages > 1 ? 's' : ''}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${d.name}`}
                    onClick={() => {
                      if (!window.confirm(`Delete “${d.name}”? This cannot be undone.`)) return;
                      void deleteDesign(d.id).then(() => setRecent((r) => r.filter((x) => x.id !== d.id)));
                    }}
                    className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-paper/85 text-ink/70 hover:text-ink"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-7">
          <Label>Borrow a layout</Label>
          {controls}
          {!list.length && <p className="text-xs text-ink/65">No template matches that.</p>}
          <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {list.map((t) => (
              <TemplateTile key={t.id} t={t} onPick={fromTemplate} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── Pages strip ─────────────────────────
function PagesStrip({ studio }: { studio: Studio }) {
  const ratio = studio.w / studio.h;
  const th = 56;
  const tw = Math.max(34, Math.min(120, th * ratio));
  return (
    <div className="flex h-[84px] shrink-0 items-center gap-2 border-t border-accent/15 bg-raised px-3">
      <div className="ed-scroll flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto py-2">
        {studio.pages.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => void studio.gotoPage(i)}
            aria-label={`Page ${i + 1}`}
            aria-current={i === studio.pageIndex}
            style={{ width: tw, height: th }}
            className={`relative shrink-0 overflow-hidden rounded-md bg-white/90 ring-2 ring-offset-2 ring-offset-raised transition-shadow ${i === studio.pageIndex ? 'ring-accent' : 'ring-transparent hover:ring-accent/40'}`}
          >
            {p.thumb && <img src={p.thumb} alt="" className="size-full object-cover" draggable={false} />}
            <span className="absolute bottom-0.5 left-0.5 rounded bg-paper/80 px-1 text-[10px] font-semibold leading-4 text-ink">{i + 1}</span>
          </button>
        ))}
        <button type="button" onClick={() => void studio.addPage()} aria-label="Add page" title="Add page" style={{ width: Math.max(44, tw * 0.7), height: th }} className="grid shrink-0 place-items-center rounded-md border border-dashed border-accent/40 text-accent hover:bg-accent/10">
          <Plus className="size-5" />
        </button>
      </div>
      <div className="flex shrink-0 items-center">
        <IconBtn label="Move page earlier" disabled={studio.pageIndex === 0} onClick={() => studio.movePage(-1)}>
          <ArrowLeft className="size-4" />
        </IconBtn>
        <IconBtn label="Move page later" disabled={studio.pageIndex === studio.pages.length - 1} onClick={() => studio.movePage(1)}>
          <ArrowRight className="size-4" />
        </IconBtn>
        <IconBtn label="Duplicate page" onClick={() => void studio.duplicatePage()}>
          <CopyPlus className="size-4" />
        </IconBtn>
        <IconBtn label="Delete page" disabled={studio.pages.length < 2} onClick={() => void studio.deletePage()}>
          <Trash2 className="size-4" />
        </IconBtn>
      </div>
    </div>
  );
}

// ───────────────────────── Editor ─────────────────────────
const noopSubscribe = () => () => {};
const zero = () => 0;

export default function Editor() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [studio, setStudio] = useState<Studio | null>(null);
  const [panel, setPanel] = useState<PanelId | null>(() => (window.innerWidth >= 1024 ? 'elements' : null));
  const [start, setStart] = useState(false);
  const [finding, setFinding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef(0);
  const internalCopy = useRef(false);
  // Read once: the hash is rewritten after boot so a reload does not start another design.
  const intent = useRef<string | null>(null);
  if (intent.current === null) intent.current = window.location.hash.match(/^#workspace\/new\/([\w-]+)/)?.[1] ?? '';

  useSyncExternalStore(studio?.subscribe ?? noopSubscribe, studio?.getVersion ?? zero);

  const notify = useCallback((message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  // Boot the canvas, then open the right design.
  useEffect(() => {
    const s = new Studio(hostRef.current!);
    setStudio(s);
    void (async () => {
      const want = intent.current;
      if (want) {
        window.history.replaceState(null, '', '#workspace');
        // "#workspace/new/custom" asks for the size picker; "blank-1240x1754-document" for an empty page of that size.
        const blank = want.match(/^blank-(\d{2,5})x(\d{2,5})(?:-([a-z]+))?$/);
        if (want === 'custom' || blank) {
          const name = blank?.[3] ? `Untitled ${blank[3]}` : undefined;
          await s.newDesign(blank ? Math.min(+blank[1], 8000) : 1080, blank ? Math.min(+blank[2], 8000) : 1080, name);
          if (!blank) setStart(true);
          return;
        }
        const t = TEMPLATES.find((x) => x.id === (DISCIPLINE_TEMPLATE[want] ?? want));
        await s.newDesign(t?.w ?? 1080, t?.h ?? 1080, t?.name, t);
        return;
      }
      const last = lastDesignId();
      if (last && (await s.open(last))) return;
      await s.newDesign(1080, 1080);
      setStart(true);
    })();
    return () => s.dispose();
  }, []);

  // The editor owns the whole screen: no page scroll or rubber-banding behind it.
  useEffect(() => {
    const root = document.documentElement;
    const prev = { overflow: root.style.overflow, behavior: root.style.overscrollBehavior };
    root.style.overflow = 'hidden';
    root.style.overscrollBehavior = 'none';
    return () => {
      root.style.overflow = prev.overflow;
      root.style.overscrollBehavior = prev.behavior;
    };
  }, []);

  // When an on-screen keyboard opens, shrink the editor to the part of the screen still visible,
  // so the text being typed is not hidden behind the keyboard.
  const [visible, setVisible] = useState<number | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const sync = () => {
      setVisible(vv.height < window.innerHeight - 80 ? vv.height : null);
      if (window.scrollY) window.scrollTo(0, 0);
    };
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, []);

  // Keyboard shortcuts and clipboard.
  useEffect(() => {
    if (!studio) return;
    const typing = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
    };
    const key = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      // Quick find opens from anywhere, even while typing.
      if (mod && k === 'k') return e.preventDefault(), setFinding((v) => !v);
      // A dialog on top owns the keyboard.
      if (typing(e.target) || document.querySelector('[aria-modal="true"]')) return;
      if (k === '/') return e.preventDefault(), setFinding(true);
      const step = e.shiftKey ? 10 : 1;
      const done = () => e.preventDefault();
      if (mod && k === 'z') return done(), void (e.shiftKey ? studio.redo() : studio.undo());
      if (mod && k === 'y') return done(), void studio.redo();
      if (mod && k === 'c') return (internalCopy.current = true), void studio.copy();
      if (mod && k === 'x') return (internalCopy.current = true), void studio.cut();
      if (mod && k === 'd') return done(), void studio.duplicate();
      if (mod && k === 'a') return done(), studio.selectAll();
      if (mod && k === 'g') return done(), e.shiftKey ? studio.ungroup() : studio.group();
      if (mod && k === 's') return done(), void studio.save().then((ok) => notify(ok ? 'Saved in this browser' : 'Could not save: storage is unavailable'));
      if (mod && (k === '=' || k === '+')) return done(), studio.zoomBy(1.25);
      if (mod && k === '-') return done(), studio.zoomBy(0.8);
      if (mod && k === '0') return done(), studio.fit();
      if (mod) return;
      if (k === 'delete' || k === 'backspace') return done(), studio.remove();
      if (k === 'escape') return studio.deselect();
      if (k === 'arrowleft') return done(), studio.nudge(-step, 0);
      if (k === 'arrowright') return done(), studio.nudge(step, 0);
      if (k === 'arrowup') return done(), studio.nudge(0, -step);
      if (k === 'arrowdown') return done(), studio.nudge(0, step);
      if (k === ']') return studio.order('forward');
      if (k === '[') return studio.order('backward');
      if (k === 't') return done(), void studio.addText('heading');
    };
    const paste = (e: ClipboardEvent) => {
      if (typing(e.target)) return;
      const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/'));
      e.preventDefault();
      if (files.length && !internalCopy.current) void studio.addUploads(files).then((n) => n && notify('Image pasted'));
      else void studio.paste();
    };
    // Once the window loses focus the system clipboard may hold something newer than our copy.
    const blur = () => (internalCopy.current = false);
    window.addEventListener('keydown', key);
    window.addEventListener('paste', paste);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('paste', paste);
      window.removeEventListener('blur', blur);
    };
  }, [studio, notify]);

  const drop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/'));
    if (files.length && studio) void studio.addUploads(files).then((n) => n && notify(`${n} image${n > 1 ? 's' : ''} added`));
  };

  const closeStart = useCallback(() => setStart(false), []);
  const closeFind = useCallback(() => setFinding(false), []);
  const openStart = useCallback(() => setStart(true), []);
  const openPanel = useCallback((id: PanelId) => setPanel(id), []);
  const togglePanel = (id: PanelId) => setPanel((cur) => (cur === id ? null : id));
  const ready = !!studio?.ready;

  return (
    <StudioContext.Provider value={studio}>
    <div className="ed-root fixed inset-0 flex flex-col bg-paper font-sans text-ink" style={visible ? { height: visible, bottom: 'auto' } : undefined}>
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-accent/20 bg-panel px-2 sm:px-3">
        <a href="#top" title="Back to the homepage" aria-label="Back to the homepage" className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg pl-1 pr-2 text-ink/85 hover:bg-ink/10">
          <ChevronLeft className="size-4" />
          <LogoMark className="h-7 w-6" label="" />
        </a>
        {studio && (
          <>
            <Popover label="File" width={230} button={<><Menu className="size-4" /><span className="hidden md:inline">File</span></>}>
              {(close) => (
                <ul className="text-[13px]">
                  {[
                    { label: 'New design…', Icon: FilePlus2, run: () => setStart(true) },
                    { label: 'Open recent…', Icon: FolderOpen, run: () => setStart(true) },
                    { label: 'Save now', Icon: Check, run: () => void studio.save().then((ok) => notify(ok ? 'Saved in this browser' : 'Could not save: storage is unavailable')) },
                    { label: 'Download project file', Icon: FileJson, run: () => download(studio.exportProject(), `${slug(studio.name)}.khayalume.json`) },
                  ].map(({ label, Icon, run }) => (
                    <li key={label}>
                      <button type="button" onClick={() => { run(); close(); }} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-ink/10">
                        <Icon className="size-4 text-accent" /> {label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Popover>
            <input
              aria-label="Design name"
              key={studio.id}
              defaultValue={studio.name}
              onBlur={(e) => e.target.value !== studio.name && studio.rename(e.target.value.trim())}
              onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
              className="h-9 min-w-0 flex-1 truncate rounded-lg border border-transparent bg-transparent px-2 text-sm font-medium text-ink outline-none hover:border-accent/25 focus:border-accent sm:max-w-[240px]"
            />
            <IconBtn label="Undo (Ctrl+Z)" disabled={!studio.canUndo} onClick={() => void studio.undo()}>
              <Undo2 className="size-4" />
            </IconBtn>
            <IconBtn label="Redo (Ctrl+Shift+Z)" disabled={!studio.canRedo} onClick={() => void studio.redo()}>
              <Redo2 className="size-4" />
            </IconBtn>
            <span className="hidden shrink-0 pl-1 text-[11px] text-ink/65 lg:block" aria-live="polite">
              {studio.saved ? 'Saved in this browser' : 'Saving…'}
            </span>
            <span className="ml-auto flex shrink-0 items-center gap-1">
              <ThemeSwitch className="mr-1 hidden md:inline-flex" />
              <button type="button" onClick={() => setFinding(true)} title="Quick find (Ctrl+K or /)" aria-label="Quick find" className="flex h-9 shrink-0 items-center gap-2 rounded-lg border border-accent/20 px-2.5 text-xs text-ink/60 hover:bg-ink/10 hover:text-ink">
                <Search className="size-4" />
                <span className="hidden xl:inline">Find anything</span>
              </button>
              <span className="hidden items-center md:flex">
                <IconBtn label="Zoom out" onClick={() => studio.zoomBy(0.8)}>
                  <ZoomOut className="size-4" />
                </IconBtn>
                <button type="button" onClick={() => studio.setZoom(1)} title="Zoom to 100%" className="h-9 w-12 rounded-lg text-center font-mono text-[11px] text-ink/80 hover:bg-ink/10">
                  {Math.round(studio.zoom * 100)}%
                </button>
                <IconBtn label="Zoom in" onClick={() => studio.zoomBy(1.25)}>
                  <ZoomIn className="size-4" />
                </IconBtn>
              </span>
              <IconBtn label="Fit page to screen" active={studio.fitMode} onClick={studio.fit}>
                <Maximize className="size-4" />
              </IconBtn>
              <Divider />
              <ResizeMenu studio={studio} notify={notify} />
              <ExportMenu studio={studio} notify={notify} />
            </span>
          </>
        )}
      </header>

      <div className="relative flex min-h-0 flex-1 flex-col md:flex-row">
        {/* Tool rail: down the side on wide screens, along the bottom on phones */}
        <nav aria-label="Tools" className="ed-scroll order-last flex h-16 shrink-0 items-stretch gap-0.5 overflow-x-auto border-t border-accent/20 bg-panel px-1 md:order-first md:h-auto md:w-[76px] md:flex-col md:overflow-y-auto md:border-r md:border-t-0 md:px-1.5 md:py-2">
          {RAIL.map(({ id, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={panel === id}
              onClick={() => togglePanel(id)}
              className={`flex min-w-[64px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium transition-colors md:min-w-0 md:flex-none md:py-2.5 ${
                panel === id ? 'bg-accent/20 text-accent-hi' : 'text-ink/70 hover:bg-ink/10 hover:text-ink'
              }`}
            >
              <Icon className="size-5" strokeWidth={1.7} />
              {PANEL_TITLES[id]}
            </button>
          ))}
        </nav>

        {/* Side panel */}
        {panel && studio && (
          <aside className="absolute inset-x-0 bottom-16 z-30 flex max-h-[58%] flex-col rounded-t-2xl border-t border-accent/25 bg-raised shadow-[0_-18px_40px_-14px_rgba(0,0,0,0.35)] md:static md:max-h-none md:w-[304px] md:shrink-0 md:rounded-none md:border-r md:border-t-0 md:border-accent/20 md:shadow-none">
            <div className="flex h-12 shrink-0 items-center justify-between pl-4 pr-2">
              <h2 className="font-display text-xl font-semibold">{PANEL_TITLES[panel]}</h2>
              <IconBtn label="Close panel" onClick={() => setPanel(null)}>
                <X className="size-4" />
              </IconBtn>
            </div>
            <div className="ed-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-6">
              <Panel id={panel} studio={studio} notify={notify} />
            </div>
          </aside>
        )}

        {/* Stage */}
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
          {studio && <Toolbar studio={studio} />}
          <div className="ed-stage relative min-h-0 flex-1" onDragOver={(e) => e.preventDefault()} onDrop={drop}>
            <div ref={hostRef} className="absolute inset-0 overflow-hidden" />
            {!ready && (
              <div className="absolute inset-0 grid place-items-center" role="status">
                <LoaderCircle className="spin-slow size-7 text-accent" aria-label="Loading" />
              </div>
            )}
            {studio && (
              <div className="absolute bottom-3 right-3 flex items-center rounded-full border border-accent/25 bg-panel/95 px-1 md:hidden">
                <IconBtn label="Zoom out" onClick={() => studio.zoomBy(0.8)}>
                  <ZoomOut className="size-4" />
                </IconBtn>
                <span className="w-10 text-center font-mono text-[11px] text-ink/80">{Math.round(studio.zoom * 100)}%</span>
                <IconBtn label="Zoom in" onClick={() => studio.zoomBy(1.25)}>
                  <ZoomIn className="size-4" />
                </IconBtn>
              </div>
            )}
          </div>
          {studio && ready && <PagesStrip studio={studio} />}
        </main>
      </div>

      {start && studio && <StartDialog studio={studio} onClose={closeStart} notify={notify} />}
      {finding && studio && <QuickFind studio={studio} onClose={closeFind} openPanel={openPanel} openStart={openStart} notify={notify} />}
      <Toast message={toast} />
    </div>
    </StudioContext.Provider>
  );
}
