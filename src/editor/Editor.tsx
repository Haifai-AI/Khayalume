import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  CopyPlus,
  Download,
  FileJson,
  FilePlus2,
  FolderOpen,
  Layers,
  LayoutTemplate,
  LoaderCircle,
  Maximize,
  Menu,
  PaintBucket,
  Pencil,
  Plus,
  Redo2,
  Ruler,
  Shapes,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
  type LucideIcon,
} from 'lucide-react';
import { LogoMark } from '../components/Atmosphere';
import { Studio, type Template } from './core';
import { SIZES } from './library';
import { PANEL_TITLES, Panel, TemplateTile, type PanelId } from './Panels';
import { deleteDesign, lastDesignId, listDesigns, type DesignMeta } from './store';
import { DISCIPLINE_TEMPLATE, TEMPLATES } from './templates';
import { Toolbar } from './Toolbar';
import { Divider, IconBtn, Label, Popover, Toast } from './ui';
import { zip } from './zip';

const RAIL: { id: PanelId; Icon: LucideIcon }[] = [
  { id: 'templates', Icon: LayoutTemplate },
  { id: 'elements', Icon: Shapes },
  { id: 'text', Icon: Type },
  { id: 'uploads', Icon: Upload },
  { id: 'draw', Icon: Pencil },
  { id: 'background', Icon: PaintBucket },
  { id: 'layers', Icon: Layers },
];

/** Browsers refuse canvases beyond roughly this many pixels (the limit on iPad Safari). */
const MAX_PIXELS = 16_000_000;

type Format = 'png' | 'jpg' | 'pdf' | 'svg';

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

async function exportDesign(studio: Studio, format: Format, scale: number, all: boolean) {
  const pages = all ? studio.pages.map((_, i) => i) : [studio.pageIndex];
  const base = slug(studio.name);
  const { w, h } = studio;

  if (format === 'pdf') {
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
  for (const i of pages) {
    const suffix = pages.length > 1 ? `-${String(i + 1).padStart(2, '0')}` : '';
    if (format === 'svg') {
      files.push({ name: `${base}${suffix}.svg`, blob: new Blob([await studio.pageSvg(i)], { type: 'image/svg+xml' }) });
    } else {
      const c = await studio.renderPage(i, scale);
      const blob = format === 'png' ? await toBlob(c, 'image/png') : await toBlob(onWhite(c), 'image/jpeg', 0.92);
      files.push({ name: `${base}${suffix}.${format}`, blob });
    }
  }
  if (files.length === 1) download(files[0].blob, files[0].name);
  else download(await zip(files), `${base}.zip`);
}

// ───────────────────────── Export menu ─────────────────────────
function ExportMenu({ studio, notify }: { studio: Studio; notify: (m: string) => void }) {
  const [format, setFormat] = useState<Format>('png');
  const [scale, setScale] = useState(1);
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const many = studio.pages.length > 1;
  const scales = [1, 2, 3].filter((s) => s === 1 || studio.w * studio.h * s * s <= MAX_PIXELS);
  const useScale = scales.includes(scale) ? scale : 1;
  const raster = format === 'png' || format === 'jpg';
  const info: Record<Format, string> = {
    png: 'Best for sharing. Keeps a transparent background.',
    jpg: 'Smaller files. Transparent areas become white.',
    pdf: 'For printing and documents. Every page in one file.',
    svg: 'Scalable vector. Fonts must be installed where it is opened.',
  };
  const run = async (close: () => void) => {
    setBusy(true);
    try {
      await exportDesign(studio, format, useScale, format === 'pdf' ? many : all && many);
      notify('Download started');
      close();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Popover
      label="Export"
      width={300}
      buttonClass="btn-gold !text-velvet px-3.5 font-semibold hover:!bg-transparent"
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
          <div className="grid grid-cols-4 gap-1.5">
            {(['png', 'jpg', 'pdf', 'svg'] as Format[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`rounded-lg border py-2 text-xs font-semibold uppercase ${format === f ? 'border-gold bg-gold/20 text-gold-light' : 'border-gold/20 hover:bg-ivory/10'}`}
              >
                {f}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-snug text-ivory/55">{info[format]}</p>
          {raster && (
            <>
              <div className="mt-3">
                <Label>Size</Label>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {scales.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScale(s)}
                    className={`rounded-lg border px-1 py-2 text-center text-xs ${useScale === s ? 'border-gold bg-gold/20 text-gold-light' : 'border-gold/20 hover:bg-ivory/10'}`}
                  >
                    <span className="block font-semibold">{s}×</span>
                    <span className="block text-[10px] text-ivory/55">
                      {studio.w * s} × {studio.h * s}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
          {many && format !== 'pdf' && (
            <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-ivory/85">
              <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} className="size-4 accent-[#CDAA7D]" />
              All {studio.pages.length} pages, as a .zip
            </label>
          )}
          <button type="button" disabled={busy} onClick={() => void run(close)} className="btn-gold mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-60">
            {busy ? <LoaderCircle className="spin-slow size-4" /> : <Download className="size-4" />}
            {busy ? 'Preparing…' : 'Download'}
          </button>
        </>
      )}
    </Popover>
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
            <span className="text-ivory/50">×</span>
            <input aria-label="Height" type="number" min={40} max={8000} value={h} onChange={(e) => setH(+e.target.value)} className="ed-input h-9 w-full" />
            <button type="button" onClick={() => apply(w, h, close)} className="btn-gold h-9 shrink-0 rounded-lg px-3 text-xs font-semibold">
              Apply
            </button>
          </div>
          <div className="mt-3">
            <Label>Presets</Label>
          </div>
          <ul>
            {SIZES.map((s) => (
              <li key={s.name}>
                <button type="button" onClick={() => apply(s.w, s.h, close)} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] hover:bg-ivory/10">
                  {s.name}
                  <span className="font-mono text-[11px] text-ivory/50">
                    {s.w} × {s.h}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] leading-snug text-ivory/50">Everything is scaled to fit and centred. Resizing clears the undo history.</p>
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
    <div className="fixed inset-0 z-[70] grid place-items-center bg-abyss/80 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Create a design" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ed-scroll relative max-h-full w-full max-w-[980px] overflow-y-auto rounded-3xl border border-gold/25 bg-[#22080F] p-5 shadow-2xl sm:p-8">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-ivory/70 hover:bg-ivory/10 hover:text-ivory">
          <X className="size-5" />
        </button>
        <h2 className="font-display text-[2rem] font-semibold leading-tight text-ivory sm:text-[2.4rem]">
          What will you <span className="gold-text italic">create</span> today?
        </h2>
        <p className="mt-1 text-sm text-ivory/60">Pick a size or start from a template. You can change either later.</p>

        <div className="mt-6">
          <Label>Start blank</Label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {SIZES.map((s) => (
              <button key={s.name} type="button" onClick={() => blank(s.w, s.h, `Untitled ${s.name.toLowerCase()}`)} className="flex items-center gap-3 rounded-xl border border-gold/15 bg-ivory/[0.04] p-2.5 text-left hover:border-gold/60 hover:bg-ivory/10">
                <span className="grid size-10 shrink-0 place-items-center">
                  <span className="block rounded-[3px] border border-gold/70 bg-gold/15" style={{ width: s.w >= s.h ? 36 : (36 * s.w) / s.h, height: s.h >= s.w ? 36 : (36 * s.h) / s.w }} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-ivory">{s.name}</span>
                  <span className="block truncate font-mono text-[10px] text-ivory/50">
                    {s.w} × {s.h}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-ivory/60">Custom size</span>
            <input aria-label="Custom width" type="number" min={40} max={8000} value={w} onChange={(e) => setW(+e.target.value)} className="ed-input h-9 w-24" />
            <span className="text-ivory/50">×</span>
            <input aria-label="Custom height" type="number" min={40} max={8000} value={h} onChange={(e) => setH(+e.target.value)} className="ed-input h-9 w-24" />
            <button type="button" onClick={() => blank(w, h)} className="btn-gold h-9 rounded-lg px-4 text-xs font-semibold">
              Create
            </button>
            <input ref={fileRef} type="file" accept=".json,.khayalume,application/json" hidden onChange={(e) => void importFile(e.target.files?.[0])} />
            <button type="button" onClick={() => fileRef.current?.click()} className="ml-auto flex h-9 items-center gap-2 rounded-lg border border-gold/25 px-3 text-xs text-ivory/85 hover:bg-ivory/10">
              <FolderOpen className="size-4 text-gold" /> Open a project file
            </button>
          </div>
        </div>

        {recent.length > 0 && (
          <div className="mt-7">
            <Label>Your recent designs</Label>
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
                    <span className="grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-xl border border-gold/20 bg-abyss/60 p-2 group-hover:border-gold">
                      {d.thumb && <img src={d.thumb} alt="" className="max-h-full max-w-full rounded-sm object-contain" draggable={false} />}
                    </span>
                    <span className="mt-1.5 block truncate text-xs font-medium text-ivory/90">{d.name}</span>
                    <span className="block text-[11px] text-ivory/50">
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
                    className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-abyss/85 text-ivory/70 hover:text-ivory"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-7">
          <Label>Start from a template</Label>
          <div className="grid grid-cols-2 items-start gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {TEMPLATES.map((t) => (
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
    <div className="flex h-[84px] shrink-0 items-center gap-2 border-t border-gold/15 bg-[#1F070E] px-3">
      <div className="ed-scroll flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto py-2">
        {studio.pages.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => void studio.gotoPage(i)}
            aria-label={`Page ${i + 1}`}
            aria-current={i === studio.pageIndex}
            style={{ width: tw, height: th }}
            className={`relative shrink-0 overflow-hidden rounded-md bg-white/90 ring-2 ring-offset-2 ring-offset-[#1F070E] transition-shadow ${i === studio.pageIndex ? 'ring-gold' : 'ring-transparent hover:ring-gold/40'}`}
          >
            {p.thumb && <img src={p.thumb} alt="" className="size-full object-cover" draggable={false} />}
            <span className="absolute bottom-0.5 left-0.5 rounded bg-abyss/80 px-1 text-[10px] font-semibold leading-4 text-ivory">{i + 1}</span>
          </button>
        ))}
        <button type="button" onClick={() => void studio.addPage()} aria-label="Add page" title="Add page" style={{ width: Math.max(44, tw * 0.7), height: th }} className="grid shrink-0 place-items-center rounded-md border border-dashed border-gold/40 text-gold hover:bg-gold/10">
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
        const t = TEMPLATES.find((x) => x.id === (DISCIPLINE_TEMPLATE[want] ?? want));
        window.history.replaceState(null, '', '#workspace');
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
      // A dialog on top owns the keyboard.
      if (typing(e.target) || document.querySelector('[aria-modal="true"]')) return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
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
  const togglePanel = (id: PanelId) => setPanel((cur) => (cur === id ? null : id));
  const ready = !!studio?.ready;

  return (
    <div className="ed-root fixed inset-0 flex flex-col bg-[#1A060D] font-sans text-ivory" style={visible ? { height: visible, bottom: 'auto' } : undefined}>
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-gold/20 bg-[#2B0A16] px-2 sm:px-3">
        <a href="#top" title="Back to the homepage" aria-label="Back to the homepage" className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg pl-1 pr-2 text-ivory/85 hover:bg-ivory/10">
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
                      <button type="button" onClick={() => { run(); close(); }} className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-ivory/10">
                        <Icon className="size-4 text-gold" /> {label}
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
              className="h-9 min-w-0 flex-1 truncate rounded-lg border border-transparent bg-transparent px-2 text-sm font-medium text-ivory outline-none hover:border-gold/25 focus:border-gold sm:max-w-[240px]"
            />
            <IconBtn label="Undo (Ctrl+Z)" disabled={!studio.canUndo} onClick={() => void studio.undo()}>
              <Undo2 className="size-4" />
            </IconBtn>
            <IconBtn label="Redo (Ctrl+Shift+Z)" disabled={!studio.canRedo} onClick={() => void studio.redo()}>
              <Redo2 className="size-4" />
            </IconBtn>
            <span className="hidden shrink-0 pl-1 text-[11px] text-ivory/45 lg:block" aria-live="polite">
              {studio.saved ? 'Saved in this browser' : 'Saving…'}
            </span>
            <span className="ml-auto flex shrink-0 items-center gap-1">
              <span className="hidden items-center md:flex">
                <IconBtn label="Zoom out" onClick={() => studio.zoomBy(0.8)}>
                  <ZoomOut className="size-4" />
                </IconBtn>
                <button type="button" onClick={() => studio.setZoom(1)} title="Zoom to 100%" className="h-9 w-12 rounded-lg text-center font-mono text-[11px] text-ivory/80 hover:bg-ivory/10">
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
        <nav aria-label="Tools" className="ed-scroll order-last flex h-16 shrink-0 items-stretch gap-0.5 overflow-x-auto border-t border-gold/20 bg-[#2B0A16] px-1 md:order-first md:h-auto md:w-[76px] md:flex-col md:overflow-y-auto md:border-r md:border-t-0 md:px-1.5 md:py-2">
          {RAIL.map(({ id, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={panel === id}
              onClick={() => togglePanel(id)}
              className={`flex min-w-[64px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium transition-colors md:min-w-0 md:flex-none md:py-2.5 ${
                panel === id ? 'bg-gold/20 text-gold-light' : 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory'
              }`}
            >
              <Icon className="size-5" strokeWidth={1.7} />
              {PANEL_TITLES[id]}
            </button>
          ))}
        </nav>

        {/* Side panel */}
        {panel && studio && (
          <aside className="absolute inset-x-0 bottom-16 z-30 flex max-h-[58%] flex-col rounded-t-2xl border-t border-gold/25 bg-[#22080F] shadow-[0_-18px_40px_-10px_rgba(0,0,0,0.7)] md:static md:max-h-none md:w-[304px] md:shrink-0 md:rounded-none md:border-r md:border-t-0 md:border-gold/20 md:shadow-none">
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
                <LoaderCircle className="spin-slow size-7 text-gold" aria-label="Loading" />
              </div>
            )}
            {studio && (
              <div className="absolute bottom-3 right-3 flex items-center rounded-full border border-gold/25 bg-[#2B0A16]/95 px-1 md:hidden">
                <IconBtn label="Zoom out" onClick={() => studio.zoomBy(0.8)}>
                  <ZoomOut className="size-4" />
                </IconBtn>
                <span className="w-10 text-center font-mono text-[11px] text-ivory/80">{Math.round(studio.zoom * 100)}%</span>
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
      <Toast message={toast} />
    </div>
  );
}
