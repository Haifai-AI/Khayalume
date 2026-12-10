import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Highlighter,
  Image as ImageIcon,
  Lock,
  PenLine,
  Pencil,
  Search,
  Shapes,
  Type,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { FabricImage, Group, Textbox, templateThumb, type FabricObject, type Studio, type Template, type TextPreset } from './core';
import { ICONS } from './icons';
import { GRADIENTS, GRAPHICS, LINES, SHAPES, requestAllFonts, type ShapeDef } from './library';
import { TEMPLATES } from './templates';
import { ColorGrid, Label, Range } from './ui';
import { makeGradient } from './core';

export type PanelId = 'templates' | 'elements' | 'text' | 'uploads' | 'draw' | 'background' | 'layers';

const tile = 'grid place-items-center rounded-xl border border-gold/15 bg-ivory/[0.04] text-ivory/85 transition-colors hover:border-gold/60 hover:bg-ivory/10';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-5">
      <Label>{title}</Label>
      {children}
    </section>
  );
}

// ───────────────────────── Templates ─────────────────────────
export function TemplateTile({ t, onPick }: { t: Template; onPick: (t: Template) => void }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let live = true;
    void templateThumb(t).then((url) => live && setSrc(url));
    return () => {
      live = false;
    };
  }, [t]);
  return (
    <button type="button" onClick={() => onPick(t)} className="group text-left">
      <span
        className="block w-full overflow-hidden rounded-xl border border-gold/20 bg-ivory/5 transition-colors group-hover:border-gold"
        style={{ aspectRatio: `${t.w} / ${t.h}`, maxHeight: 230 }}
      >
        {src && <img src={src} alt="" className="size-full object-cover" draggable={false} />}
      </span>
      <span className="mt-1.5 block truncate text-xs font-medium text-ivory/90">{t.name}</span>
      <span className="block truncate text-[11px] text-ivory/50">{t.tag}</span>
    </button>
  );
}

function TemplatesPanel({ studio, notify }: { studio: Studio; notify: (m: string) => void }) {
  return (
    <>
      <p className="mb-3 text-xs leading-relaxed text-ivory/60">
        A template replaces what is on this page, scaled to fit. Undo brings your page back.
      </p>
      <div className="grid grid-cols-2 items-start gap-3">
        {TEMPLATES.map((t) => (
          <TemplateTile
            key={t.id}
            t={t}
            onPick={(tpl) => {
              void studio.applyTemplate(tpl);
              notify(`${tpl.name} applied`);
            }}
          />
        ))}
      </div>
    </>
  );
}

// ───────────────────────── Elements ─────────────────────────
function ShapePreview({ def }: { def: ShapeDef }) {
  const p = { fill: 'currentColor' };
  const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 7 };
  return (
    <svg viewBox="-6 -6 112 112" className="size-9" aria-hidden>
      {def.d && <path d={def.d} {...p} />}
      {def.prim === 'rect' && <rect width="100" height="100" {...p} />}
      {def.prim === 'rounded' && <rect width="100" height="100" rx="18" {...p} />}
      {def.prim === 'pill' && <rect y="30" width="100" height="40" rx="20" {...p} />}
      {def.prim === 'circle' && <circle cx="50" cy="50" r="50" {...p} />}
      {def.prim === 'ellipse' && <ellipse cx="50" cy="50" rx="50" ry="32" {...p} />}
      {def.prim === 'triangle' && <path d="M50 4 100 96H0z" {...p} />}
      {def.prim === 'frame' && <rect x="10" y="0" width="80" height="100" {...line} />}
      {def.prim === 'ring' && <circle cx="50" cy="50" r="46" {...line} />}
    </svg>
  );
}

function ElementsPanel({ studio }: { studio: Studio }) {
  const [q, setQ] = useState('');
  const match = (name: string) => name.toLowerCase().includes(q.trim().toLowerCase());
  const shapes = SHAPES.filter((s) => match(s.name));
  const lines = LINES.filter((l) => match(l.name));
  const graphics = GRAPHICS.filter((g) => match(g.name));
  const icons = Object.keys(ICONS).filter(match);
  const empty = !shapes.length && !lines.length && !graphics.length && !icons.length;
  return (
    <>
      <label className="relative mb-4 block">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ivory/45" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shapes and icons" aria-label="Search elements" className="ed-input h-10 w-full pl-8" />
      </label>
      {empty && <p className="text-xs text-ivory/55">Nothing matches “{q}”. Try “star”, “arrow” or “heart”.</p>}
      {shapes.length > 0 && (
        <Section title="Shapes">
          <div className="grid grid-cols-4 gap-2">
            {shapes.map((s) => (
              <button key={s.id} type="button" title={s.name} aria-label={s.name} onClick={() => studio.addShape(s)} className={`${tile} aspect-square text-gold`}>
                <ShapePreview def={s} />
              </button>
            ))}
          </div>
        </Section>
      )}
      {lines.length > 0 && (
        <Section title="Lines">
          <div className="grid grid-cols-2 gap-2">
            {lines.map((l) => (
              <button key={l.id} type="button" title={l.name} aria-label={l.name} onClick={() => studio.addLine(l)} className={`${tile} h-11 px-3`}>
                <svg viewBox="0 0 100 20" className="h-5 w-full" aria-hidden>
                  <path
                    d={`M4 10H96${l.arrow ? ' M86 3 96 10 86 17' : ''}${l.arrow === 'both' ? ' M14 3 4 10 14 17' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={l.width > 6 ? 5 : 2.5}
                    strokeDasharray={l.dash ? (l.dash[0] === 1 ? '0.5 7' : '9 6') : undefined}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ))}
          </div>
        </Section>
      )}
      {graphics.length > 0 && (
        <Section title="Ornaments">
          <div className="grid grid-cols-4 gap-2">
            {graphics.map((g) => (
              <button
                key={g.id}
                type="button"
                title={g.name}
                aria-label={g.name}
                onClick={() => void studio.addSvg(g.svg, g.name, '#641C34', 0.36)}
                className={`${tile} aspect-square p-2 text-gold [&>svg]:size-full`}
                dangerouslySetInnerHTML={{ __html: g.svg }}
              />
            ))}
          </div>
        </Section>
      )}
      {icons.length > 0 && (
        <Section title="Icons">
          <div className="grid grid-cols-6 gap-1.5">
            {icons.map((name) => {
              const Icon = ICONS[name];
              return (
                <button
                  key={name}
                  type="button"
                  title={name}
                  aria-label={`${name} icon`}
                  // The rendered <svg> is the source: no second copy of the icon data is shipped.
                  onClick={(e) => {
                    const svg = e.currentTarget.querySelector('svg');
                    if (svg) void studio.addSvg(svg.outerHTML, name);
                  }}
                  className={`${tile} aspect-square`}
                >
                  <Icon className="size-5" strokeWidth={1.75} />
                </button>
              );
            })}
          </div>
        </Section>
      )}
    </>
  );
}

// ───────────────────────── Text ─────────────────────────
const STYLES: { label: string; font: string; css?: CSSProperties; props: Record<string, unknown> }[] = [
  { label: 'Elegant serif', font: 'Cormorant Garamond', css: { fontStyle: 'italic', fontWeight: 600 }, props: { fontStyle: 'italic', fontWeight: 700 } },
  { label: 'MODERN CAPS', font: 'Montserrat', css: { fontWeight: 700, letterSpacing: '0.2em', fontSize: 15 }, props: { fontWeight: 700, charSpacing: 220 } },
  { label: 'BOLD IMPACT', font: 'Anton', css: { letterSpacing: '0.02em' }, props: { fontWeight: 400 } },
  { label: 'Signature', font: 'Great Vibes', css: { fontSize: 26 }, props: { fontWeight: 400 } },
  { label: 'ART DECO', font: 'Cinzel', css: { fontWeight: 700, letterSpacing: '0.12em' }, props: { fontWeight: 700, charSpacing: 140 } },
  { label: 'Handwritten note', font: 'Caveat', css: { fontSize: 24, fontWeight: 700 }, props: { fontWeight: 700 } },
  { label: 'Retro script', font: 'Pacifico', css: {}, props: { fontWeight: 400, fill: '#C2557A' } },
  { label: 'Editorial display', font: 'DM Serif Display', css: {}, props: { fontWeight: 400 } },
  { label: 'Gold leaf', font: 'Playfair Display', css: { fontWeight: 700, color: '#CDAA7D' }, props: { fontWeight: 700, fill: makeGradient(GRADIENTS[1]) } },
  { label: 'Outlined', font: 'Poppins', css: { fontWeight: 700, WebkitTextStroke: '1px #FFF3E6', color: 'transparent' }, props: { fontWeight: 700, fill: 'rgba(0,0,0,0)', stroke: '#1A060D', strokeWidth: 3, paintFirst: 'stroke' } },
  { label: 'mono_code', font: 'JetBrains Mono', css: { fontSize: 15 }, props: { fontWeight: 400 } },
  { label: 'خَيَالُوم', font: 'Aref Ruqaa', css: { fontSize: 26, fontWeight: 700 }, props: { fontWeight: 700, direction: 'rtl' } },
];

function TextPanel({ studio }: { studio: Studio }) {
  useEffect(requestAllFonts, []);
  const add = (preset: TextPreset) => () => void studio.addText(preset);
  return (
    <>
      <Section title="Add text">
        <div className="space-y-2">
          <button type="button" onClick={add('heading')} className={`${tile} w-full justify-start px-4 py-3 font-display text-[28px] font-bold leading-none`}>
            Add a heading
          </button>
          <button type="button" onClick={add('subheading')} className={`${tile} w-full justify-start px-4 py-2.5 text-[17px] font-bold`}>
            Add a subheading
          </button>
          <button type="button" onClick={add('body')} className={`${tile} w-full justify-start px-4 py-2.5 text-[13px]`}>
            Add a little bit of body text
          </button>
        </div>
      </Section>
      <Section title="Styles">
        <div className="grid grid-cols-2 gap-2">
          {STYLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => void studio.addText(s.font === 'Aref Ruqaa' ? 'arabic' : 'heading', { fontFamily: s.font, text: s.label, ...s.props })}
              style={{ fontFamily: `"${s.font}"`, fontSize: 19, ...s.css }}
              className={`${tile} h-16 overflow-hidden px-2 text-center leading-tight`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </Section>
      <p className="text-[11px] leading-relaxed text-ivory/50">Double-click text on the page to type. On a tablet, select it and tap Edit.</p>
    </>
  );
}

// ───────────────────────── Uploads ─────────────────────────
function UploadsPanel({ studio, notify }: { studio: Studio; notify: (m: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = async (files: FileList | File[] | null) => {
    if (!files?.length) return;
    const n = await studio.addUploads([...files]);
    notify(n ? `${n} image${n > 1 ? 's' : ''} added` : 'That file is not an image');
  };
  return (
    <>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { void take(e.target.files); e.target.value = ''; }} />
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files); }}
        className={`flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed px-4 py-7 text-center transition-colors ${over ? 'border-gold bg-gold/15' : 'border-gold/40 hover:bg-ivory/5'}`}
      >
        <Upload className="size-6 text-gold" />
        <span className="text-sm font-semibold text-ivory">Upload images</span>
        <span className="text-[11px] leading-snug text-ivory/55">PNG, JPG, SVG, WebP or GIF. You can also drop or paste an image straight onto the page.</span>
      </button>
      {studio.uploads.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {studio.uploads.map((id) => (
            <div key={id} className="group relative">
              <button type="button" onClick={() => void studio.addImage(id)} aria-label="Add image to page" className="block aspect-square w-full overflow-hidden rounded-xl border border-gold/20 bg-[repeating-conic-gradient(#3a1320_0_25%,#2b0a16_0_50%)] bg-[length:16px_16px] hover:border-gold">
                <img src={studio.assets[id]} alt="" className="size-full object-contain" draggable={false} />
              </button>
              <button type="button" onClick={() => studio.removeUpload(id)} aria-label="Remove from uploads" className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-abyss/85 text-ivory/80 hover:text-ivory">
                <X className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 text-[11px] leading-relaxed text-ivory/50">Uploads are kept inside this browser with your design. Nothing is sent to a server.</p>
    </>
  );
}

// ───────────────────────── Draw ─────────────────────────
const PENS = [
  { id: 'pen', name: 'Pen', width: 6, alpha: 1, Icon: PenLine },
  { id: 'marker', name: 'Marker', width: 18, alpha: 1, Icon: Pencil },
  { id: 'highlighter', name: 'Highlighter', width: 42, alpha: 0.4, Icon: Highlighter },
];

function withAlpha(hex: string, alpha: number) {
  if (alpha >= 1 || !/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function DrawPanel({ studio }: { studio: Studio }) {
  const [pen, setPen] = useState('pen');
  const [color, setColor] = useState('#641C34');
  const [width, setWidth] = useState(6);
  const alpha = PENS.find((p) => p.id === pen)!.alpha;
  useEffect(() => {
    studio.setDrawing(true, { color: withAlpha(color, alpha), width });
  }, [studio, color, width, alpha]);
  useEffect(() => () => studio.setDrawing(false), [studio]);
  return (
    <>
      <Section title="Pen">
        <div className="grid grid-cols-3 gap-2">
          {PENS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => { setPen(p.id); setWidth(p.width); }}
              className={`${tile} flex-col gap-1.5 py-3 text-xs ${pen === p.id ? '!border-gold bg-gold/20 text-gold-light' : ''}`}
            >
              <p.Icon className="size-5" />
              {p.name}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Size">
        <Range label="Thickness" value={width} min={1} max={90} onChange={(v) => setWidth(v)} />
      </Section>
      <Section title="Colour">
        <ColorGrid value={color} onChange={(c) => typeof c === 'string' && c && setColor(c)} />
      </Section>
      <p className="text-[11px] leading-relaxed text-ivory/50">Draw on the page with a mouse, finger or pencil. Each stroke becomes an object you can move, recolour or delete. Open another panel to stop drawing.</p>
    </>
  );
}

// ───────────────────────── Background ─────────────────────────
function BackgroundPanel({ studio }: { studio: Studio }) {
  return (
    <>
      <Section title="Colour">
        <ColorGrid value={studio.background} allowNone onChange={(c) => studio.setBackground(c)} />
      </Section>
      <Section title="Gradients">
        <div className="grid grid-cols-3 gap-2">
          {GRADIENTS.map((g) => (
            <button
              key={g.name}
              type="button"
              onClick={() => studio.setBackground(makeGradient(g))}
              className="overflow-hidden rounded-xl border border-gold/20 text-left hover:border-gold"
            >
              <span className="block h-14" style={{ background: `linear-gradient(${g.angle}deg, ${g.stops.join(', ')})` }} />
              <span className="block truncate px-2 py-1 text-[11px] text-ivory/75">{g.name}</span>
            </button>
          ))}
        </div>
      </Section>
      <p className="text-[11px] leading-relaxed text-ivory/50">Choose “none” for a transparent page: PNG exports keep the transparency. To use a photo, upload it, select it and choose “Set as background”.</p>
    </>
  );
}

// ───────────────────────── Layers ─────────────────────────
function layerLabel(o: FabricObject): string {
  if (o instanceof Textbox) return o.text.replace(/\s+/g, ' ').slice(0, 30) || 'Text';
  return o.name || (o instanceof FabricImage ? 'Image' : o instanceof Group ? 'Group' : 'Shape');
}

function LayersPanel({ studio }: { studio: Studio }) {
  const layers = [...studio.objects()].reverse();
  const selected = new Set(studio.actives());
  const iconBtn = 'grid size-7 shrink-0 place-items-center rounded-md text-ivory/60 hover:bg-ivory/10 hover:text-ivory';
  if (!layers.length) return <p className="text-xs leading-relaxed text-ivory/55">This page is empty. Add text, shapes or images and they will be listed here, top layer first.</p>;
  return (
    <ul className="space-y-1">
      {layers.map((o) => {
        const Icon = o instanceof Textbox ? Type : o instanceof FabricImage ? ImageIcon : Shapes;
        return (
          <li key={o.id} className={`flex items-center gap-1 rounded-lg border pl-1 pr-1 ${selected.has(o) ? 'border-gold/60 bg-gold/15' : 'border-transparent hover:bg-ivory/5'}`}>
            <button type="button" onClick={() => studio.select([o])} className={`flex min-w-0 flex-1 items-center gap-2 py-2 pl-1.5 text-left text-[13px] ${o.visible ? 'text-ivory/90' : 'text-ivory/40'}`}>
              <Icon className="size-4 shrink-0 text-gold/80" />
              <span className="truncate">{layerLabel(o)}</span>
            </button>
            <button type="button" className={iconBtn} aria-label="Bring forward" title="Bring forward" onClick={() => { studio.select([o]); studio.order('forward'); }}>
              <ChevronUp className="size-4" />
            </button>
            <button type="button" className={iconBtn} aria-label="Send backward" title="Send backward" onClick={() => { studio.select([o]); studio.order('backward'); }}>
              <ChevronDown className="size-4" />
            </button>
            <button type="button" className={iconBtn} aria-label={o.locked ? 'Unlock' : 'Lock'} title={o.locked ? 'Unlock' : 'Lock'} onClick={() => studio.toggleLock(o)}>
              {o.locked ? <Lock className="size-3.5 text-gold" /> : <Unlock className="size-3.5" />}
            </button>
            <button type="button" className={iconBtn} aria-label={o.visible ? 'Hide' : 'Show'} title={o.visible ? 'Hide' : 'Show'} onClick={() => studio.toggleVisible(o)}>
              {o.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export const PANEL_TITLES: Record<PanelId, string> = {
  templates: 'Templates',
  elements: 'Elements',
  text: 'Text',
  uploads: 'Uploads',
  draw: 'Draw',
  background: 'Background',
  layers: 'Layers',
};

export function Panel({ id, studio, notify }: { id: PanelId; studio: Studio; notify: (m: string) => void }) {
  const body = useMemo(() => {
    switch (id) {
      case 'templates':
        return <TemplatesPanel studio={studio} notify={notify} />;
      case 'elements':
        return <ElementsPanel studio={studio} />;
      case 'text':
        return <TextPanel studio={studio} />;
      case 'uploads':
        return <UploadsPanel studio={studio} notify={notify} />;
      case 'draw':
        return <DrawPanel studio={studio} />;
      case 'background':
        return <BackgroundPanel studio={studio} />;
      case 'layers':
        return <LayersPanel studio={studio} />;
    }
    // The studio's version is in the dependency list so panels showing live data stay current.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, studio, notify, studio.version]);
  return body;
}
