import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import {
  ArrowRight,
  ChartColumn,
  ChevronDown,
  ChevronUp,
  Dices,
  Eye,
  EyeOff,
  Highlighter,
  Image as ImageIcon,
  Lock,
  PenLine,
  Pencil,
  Plus,
  Search,
  Shapes,
  Type,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import { FORGE, defaults, type ForgeDef } from '../lib/forge';
import { FabricImage, Group, Textbox, makeGradient, templateThumb, withAlpha, type FabricObject, type Studio, type Template, type TextPreset } from './core';
import { ICONS } from './icons';
import { GRADIENTS, GRAPHICS, LINES, MOODS, SHAPES, SHAPE_GROUPS, requestAllFonts, type ShapeDef } from './library';
import { TEMPLATES, TEMPLATE_KINDS } from './templates';
import { ColorGrid, Label, Range, Segmented, Switch } from './ui';

export type PanelId = 'templates' | 'elements' | 'forge' | 'text' | 'uploads' | 'draw' | 'background' | 'layers' | 'batch';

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

/** Kind chips and a search box over the template list. Shared with the start screen. */
export function useTemplateFilter() {
  const [kind, setKind] = useState('All');
  const [q, setQ] = useState('');
  const needle = q.trim().toLowerCase();
  const list = TEMPLATES.filter((t) => (kind === 'All' || t.kind === kind) && (!needle || `${t.name} ${t.tag} ${t.kind}`.toLowerCase().includes(needle)));
  const controls = (
    <div className="mb-3">
      <label className="relative mb-2 block">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-ivory/45" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search templates" aria-label="Search templates" className="ed-input h-10 w-full pl-8" />
      </label>
      <div className="flex flex-wrap gap-1.5">
        {['All', ...TEMPLATE_KINDS].map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`rounded-full border px-2.5 py-1 text-[11px] ${kind === k ? 'border-gold bg-gold/20 text-gold-light' : 'border-gold/20 text-ivory/75 hover:bg-ivory/10'}`}>
            {k}
          </button>
        ))}
      </div>
    </div>
  );
  return { list, controls };
}

function TemplatesPanel({ studio, notify }: { studio: Studio; notify: (m: string) => void }) {
  const { list, controls } = useTemplateFilter();
  return (
    <>
      {controls}
      <p className="mb-3 text-xs leading-relaxed text-ivory/60">A template replaces what is on this page, scaled to fit. Undo brings your page back.</p>
      {!list.length && <p className="text-xs text-ivory/55">No template matches that.</p>}
      <div className="grid grid-cols-2 items-start gap-3">
        {list.map((t) => (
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
  const box = def.box ?? 100;
  const pad = box * 0.07;
  return (
    <svg viewBox={`${-pad} ${-pad} ${box + pad * 2} ${box + pad * 2}`} className="size-9" aria-hidden>
      {def.d && (def.stroke ? <path d={def.d} fill="none" stroke="currentColor" strokeWidth={box * 0.055} strokeLinecap="round" strokeLinejoin="round" /> : <path d={def.d} {...p} />)}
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
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shapes, ornaments, icons" aria-label="Search elements" className="ed-input h-10 w-full pl-8" />
      </label>
      {empty && <p className="text-xs text-ivory/55">Nothing matches “{q}”. Try “star”, “arch” or “leaf”.</p>}
      {SHAPE_GROUPS.map((group) => {
        const inGroup = shapes.filter((s) => s.group === group);
        if (!inGroup.length) return null;
        return (
          <Section key={group} title={group}>
            <div className="grid grid-cols-5 gap-1.5">
              {inGroup.map((s) => (
                <button key={s.id} type="button" title={s.name} aria-label={s.name} onClick={() => studio.addShape(s, s.stroke ? '#641C34' : undefined)} className={`${tile} aspect-square text-gold`}>
                  <ShapePreview def={s} />
                </button>
              ))}
            </div>
          </Section>
        );
      })}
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

// ───────────────────────── Pattern Forge ─────────────────────────
function ForgeThumb({ def }: { def: ForgeDef }) {
  const d = useMemo(() => def.build(defaults(def), 7), [def]);
  return (
    <svg viewBox="-4 -4 208 208" className="size-full" aria-hidden>
      {def.paint === 'fill' ? <path d={d} fill="currentColor" /> : <path d={d} fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />}
    </svg>
  );
}

function ChartMaker({ studio }: { studio: Studio }) {
  const [kind, setKind] = useState<'bar' | 'line' | 'donut'>('bar');
  const [numbers, setNumbers] = useState('24, 38, 31, 52, 47');
  const [labels, setLabels] = useState('Mon, Tue, Wed, Thu, Fri');
  const values = numbers.split(/[,\s]+/).map(Number).filter((v) => Number.isFinite(v));
  return (
    <Section title="Chart from numbers">
      <Segmented
        value={kind}
        options={[
          { id: 'bar', label: 'Bars' },
          { id: 'line', label: 'Line' },
          { id: 'donut', label: 'Donut' },
        ]}
        onChange={setKind}
      />
      <input aria-label="Numbers" value={numbers} onChange={(e) => setNumbers(e.target.value)} placeholder="Numbers, separated by commas" className="ed-input mt-2 h-9 w-full font-mono" />
      <input aria-label="Labels" value={labels} onChange={(e) => setLabels(e.target.value)} placeholder="Labels (optional)" className="ed-input mt-1.5 h-9 w-full" />
      <button type="button" disabled={!values.length} onClick={() => void studio.addChart(kind, values, labels.split(',').map((x) => x.trim()))} className={`${tile} mt-2 !flex h-10 w-full items-center justify-center gap-2 text-xs font-semibold disabled:opacity-40`}>
        <ChartColumn className="size-4 text-gold" /> Add the chart
      </button>
    </Section>
  );
}

function ForgePanel({ studio }: { studio: Studio }) {
  const selected = studio.forged();
  const [pick, setPick] = useState(FORGE[0].id);
  const [draft, setDraft] = useState<Record<string, Record<string, number>>>({});
  const [seed, setSeed] = useState(7);
  const [color, setColor] = useState('#641C34');
  // With a Forge shape selected on the page, the sliders edit that shape directly.
  const def = FORGE.find((f) => f.id === (selected ? selected.forge.id : pick)) ?? FORGE[0];
  const values = selected ? { ...defaults(def), ...selected.forge.params } : { ...defaults(def), ...draft[def.id] };
  const liveSeed = selected ? selected.forge.seed : seed;
  const d = useMemo(() => def.build(values, liveSeed), [def, JSON.stringify(values), liveSeed]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (key: string, v: number, done: boolean) => {
    if (selected) studio.reforge({ ...values, [key]: v }, liveSeed, done);
    else setDraft((cur) => ({ ...cur, [def.id]: { ...values, [key]: v } }));
  };
  const shuffle = () => {
    const next = Math.floor(Math.random() * 9999) + 1;
    if (selected) studio.reforge(values, next);
    else setSeed(next);
  };
  return (
    <>
      <p className="mb-3 text-xs leading-relaxed text-ivory/60">Shapes drawn from a few numbers. Move a slider and the shape redraws. Select one on the page later and its sliders come back.</p>
      {!selected && (
        <div className="mb-4 grid grid-cols-4 gap-1.5">
          {FORGE.map((f) => (
            <button key={f.id} type="button" title={f.name} aria-label={f.name} aria-pressed={pick === f.id} onClick={() => setPick(f.id)} className={`${tile} aspect-square p-2 ${pick === f.id ? '!border-gold bg-gold/20 text-gold-light' : 'text-gold'}`}>
              <ForgeThumb def={f} />
            </button>
          ))}
        </div>
      )}
      <div className="mb-3 overflow-hidden rounded-2xl border border-gold/25 bg-[#F4ECDF]">
        <svg viewBox="-10 -10 220 220" className="mx-auto block aspect-square w-full max-w-[230px]" role="img" aria-label={`${def.name} preview`}>
          {def.paint === 'fill' ? <path d={d} fill={selected ? '#641C34' : color} /> : <path d={d} fill="none" stroke={selected ? '#641C34' : color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        </svg>
      </div>
      <div className="mb-1 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold leading-none">{def.name}</h3>
        {selected && <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-light">Editing the one on the page</span>}
      </div>
      {def.params.map((prm) => (
        <Range
          key={prm.key}
          label={prm.label}
          value={values[prm.key]}
          min={prm.min}
          max={prm.max}
          step={prm.step ?? 1}
          format={(v) => ((prm.step ?? 1) < 1 ? v.toFixed(2) : `${Math.round(v)}`)}
          onChange={(v, done) => set(prm.key, v, done)}
        />
      ))}
      <div className="mt-2 flex gap-2">
        {def.seeded && (
          <button type="button" onClick={shuffle} className={`${tile} h-10 flex-1 gap-2 text-xs font-semibold`}>
            <Dices className="size-4 text-gold" /> Shuffle
          </button>
        )}
        {!selected && (
          <button type="button" onClick={() => studio.addForge(def.id, values, seed, color)} className="btn-gold flex h-10 flex-[2] items-center justify-center gap-2 rounded-xl text-xs font-semibold">
            <Plus className="size-4" /> Add to page
          </button>
        )}
        {selected && (
          <button type="button" onClick={() => studio.deselect()} className={`${tile} h-10 flex-1 text-xs font-semibold`}>
            Make a new one
          </button>
        )}
      </div>
      {!selected && (
        <div className="mt-4">
          <Section title="Colour">
            <ColorGrid value={color} onChange={(c) => typeof c === 'string' && c && setColor(c)} colors={['#641C34', '#1A060D', '#CDAA7D', '#9C7A4E', '#FFF3E6', '#C2557A', '#4FA387', '#6A8BE0']} />
          </Section>
        </div>
      )}
      <div className="mt-5 border-t border-gold/15 pt-4">
        <ChartMaker studio={studio} />
      </div>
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
            Heading
          </button>
          <button type="button" onClick={add('subheading')} className={`${tile} w-full justify-start px-4 py-2.5 text-[17px] font-bold`}>
            Subheading
          </button>
          <button type="button" onClick={add('body')} className={`${tile} w-full justify-start px-4 py-2.5 text-[13px]`}>
            A paragraph of body text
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
      <Section title="Mirror drawing">
        <Segmented
          cols={4}
          value={studio.symmetry.folds}
          options={[1, 2, 3, 4, 6, 8, 12, 16].map((n) => ({ id: n, label: n === 1 ? 'Off' : `${n}×` }))}
          onChange={(n) => studio.setSymmetry(n, studio.symmetry.mirror)}
        />
        <div className="mt-1.5">
          <Switch label="Also reflect each stroke" checked={studio.symmetry.mirror} onChange={(v) => studio.setSymmetry(studio.symmetry.folds, v)} />
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-ivory/50">Every stroke is repeated around the middle of the page while you draw it. Eight with reflection is where mandalas start.</p>
      </Section>
      <Section title="Colour">
        <ColorGrid value={color} onChange={(c) => typeof c === 'string' && c && setColor(c)} />
      </Section>
      <p className="text-[11px] leading-relaxed text-ivory/50">Draw with a mouse, finger or pencil. Each stroke becomes an object you can move, recolour or delete. Open another panel to stop drawing.</p>
    </>
  );
}

// ───────────────────────── Page ─────────────────────────
function MoodRow({ colors }: { colors: string[] }) {
  return (
    <span className="flex h-7 overflow-hidden rounded-md border border-ivory/15">
      {colors.map((c) => (
        <span key={c} className="flex-1" style={{ background: c }} />
      ))}
    </span>
  );
}

function PagePanel({ studio, notify }: { studio: Studio; notify: (m: string) => void }) {
  const [swap, setSwap] = useState<string | null>(null);
  const [seed, setSeed] = useState(3);
  const used = studio.docColors(16);
  return (
    <>
      <Section title="Page colour">
        <div className="mb-2 rounded-xl border border-gold/20 px-3 py-1">
          <Switch label="Transparent page" checked={!studio.background} onChange={(on) => studio.setBackground(on ? '' : '#FFFFFF')} />
        </div>
        <ColorGrid value={studio.background} gradients onChange={(c) => studio.setBackground(c)} />
        <p className="mt-2 text-[11px] leading-relaxed text-ivory/50">A transparent page shows as a checkerboard here. PNG and WebP exports keep it see-through.</p>
      </Section>
      <Section title="Atmospheres">
        <div className="grid grid-cols-3 gap-2">
          {MOODS.map((m, i) => (
            <button
              key={m.name}
              type="button"
              title={`${m.name} atmosphere`}
              onClick={() => {
                studio.addAtmosphere(m.colors, seed + i);
                setSeed((n) => n + 1);
              }}
              className="overflow-hidden rounded-xl border border-gold/20 text-left hover:border-gold"
            >
              <span
                className="block h-12"
                style={{
                  backgroundColor: m.colors[0],
                  backgroundImage: `radial-gradient(circle at 25% 30%, ${withAlpha(m.colors[2], 0.95)}, transparent 60%), radial-gradient(circle at 78% 68%, ${withAlpha(m.colors[3], 0.9)}, transparent 62%), radial-gradient(circle at 60% 10%, ${withAlpha(m.colors[1], 0.9)}, transparent 55%)`,
                }}
              />
              <span className="block truncate px-2 py-1 text-[11px] text-ivory/75">{m.name}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-ivory/50">Soft patches of colour behind everything. Click the same one again for a different arrangement. It arrives locked; unlock it in Layers to move it.</p>
      </Section>
      <Section title="Recolour the whole page">
        <div className="space-y-1.5">
          {MOODS.map((m) => (
            <button
              key={m.name}
              type="button"
              onClick={() => {
                studio.applyMood(m.colors);
                notify(`Recoloured: ${m.name}`);
              }}
              className="flex w-full items-center gap-2.5 rounded-lg border border-gold/15 p-1.5 text-left text-xs hover:border-gold/60 hover:bg-ivory/5"
            >
              <span className="w-24 shrink-0">
                <MoodRow colors={m.colors} />
              </span>
              <span className="truncate text-ivory/85">{m.name}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-ivory/50">Every colour on the page is swapped for one from the mood: dark stays dark, light stays light. Photos are left alone. One undo puts it back.</p>
      </Section>
      {used.length > 0 && (
        <Section title="Swap one colour everywhere">
          <div className="grid grid-cols-8 gap-1.5">
            {used.map((c) => (
              <button key={c} type="button" title={c} aria-label={`Swap ${c}`} aria-pressed={swap === c} onClick={() => setSwap(swap === c ? null : c)} style={{ background: c }} className={`aspect-square rounded-md border border-ivory/15 ${swap === c ? 'ring-2 ring-gold ring-offset-1 ring-offset-[#22080F]' : ''}`} />
            ))}
          </div>
          {swap ? (
            <div className="mt-3 rounded-xl border border-gold/20 p-2.5">
              <p className="mb-2 flex items-center gap-2 text-xs text-ivory/80">
                <span className="size-4 rounded border border-ivory/20" style={{ background: swap }} /> <ArrowRight className="size-3.5 text-gold" /> pick its replacement
              </p>
              <ColorGrid
                value={swap}
                onChange={(c, done) => {
                  if (typeof c !== 'string' || !c || !done) return;
                  const n = studio.replaceColor(swap, c);
                  notify(n ? `Changed in ${n} place${n > 1 ? 's' : ''}` : 'Nothing uses that colour any more');
                  setSwap(null);
                }}
              />
            </div>
          ) : (
            <p className="mt-2 text-[11px] leading-relaxed text-ivory/50">These are the colours this page uses. Pick one to replace it wherever it appears.</p>
          )}
        </Section>
      )}
    </>
  );
}

// ───────────────────────── Batch ─────────────────────────
/** Splits pasted spreadsheet rows: tabs if there are any, otherwise commas, with "quoted, cells" kept whole. */
function parseTable(text: string): string[][] {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const sep = lines.some((l) => l.includes('\t')) ? '\t' : ',';
  return lines.map((line) => {
    const cells: string[] = [];
    let cur = '';
    let quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (quoted && line[i + 1] === '"') (cur += '"'), i++;
        else quoted = !quoted;
      } else if (ch === sep && !quoted) {
        cells.push(cur.trim());
        cur = '';
      } else cur += ch;
    }
    cells.push(cur.trim());
    return cells;
  });
}

function BatchPanel({ studio, notify }: { studio: Studio; notify: (m: string) => void }) {
  const fields = studio.placeholders();
  const [text, setText] = useState('');
  const table = parseTable(text);
  const header = table[0] ?? [];
  const rows = table.slice(1).map((cells) => Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ''])));
  const known = new Set(header.map((h) => h.trim().toLowerCase()));
  const missing = fields.filter((f) => !known.has(f.toLowerCase()));
  return (
    <>
      <p className="mb-3 text-xs leading-relaxed text-ivory/60">
        Make one page per person, product or date. Write a name in curly brackets in any text on this page, such as <span className="font-mono text-gold-light">{'{name}'}</span>, then paste a table whose first row holds the same names.
      </p>
      <Section title="Placeholders on this page">
        {fields.length ? (
          <div className="flex flex-wrap gap-1.5">
            {fields.map((f) => (
              <span key={f} className={`rounded-full border px-2.5 py-1 font-mono text-[11px] ${known.has(f.toLowerCase()) ? 'border-gold bg-gold/20 text-gold-light' : 'border-gold/25 text-ivory/75'}`}>{`{${f}}`}</span>
            ))}
          </div>
        ) : (
          <div>
            <p className="text-xs leading-relaxed text-ivory/55">None yet.</p>
            <button type="button" onClick={() => void studio.addText('heading', { text: '{name}' })} className={`${tile} mt-2 h-9 w-full text-xs font-semibold`}>
              Add a {'{name}'} text box to try it
            </button>
          </div>
        )}
      </Section>
      <Section title="Your table">
        <textarea
          aria-label="Table data"
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          placeholder={'name, date\nNoor, 14 June\nSami, 21 June'}
          className="ed-input h-36 w-full resize-y py-2 font-mono leading-relaxed"
        />
        <p className="mt-1.5 text-[11px] leading-relaxed text-ivory/50">Copy cells straight from a spreadsheet, or type commas between values.</p>
        {rows.length > 0 && missing.length > 0 && fields.length > 0 && <p className="mt-1.5 text-[11px] leading-relaxed text-[#F5B8A8]">No column for {missing.map((m) => `{${m}}`).join(', ')}. Those will be left as they are.</p>}
      </Section>
      <button
        type="button"
        disabled={!rows.length || !fields.length}
        onClick={() => void studio.batchPages(rows).then((n) => notify(n ? `${n} page${n > 1 ? 's' : ''} added after this one` : 'Nothing to make'))}
        className="btn-gold flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold disabled:opacity-40"
      >
        {rows.length ? `Make ${Math.min(rows.length, 200)} page${rows.length > 1 ? 's' : ''}` : 'Make pages'}
      </button>
      <p className="mt-3 text-[11px] leading-relaxed text-ivory/50">This page stays as the master. Export with “All pages” to get every one as a file.</p>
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
  forge: 'Forge',
  text: 'Text',
  uploads: 'Images',
  draw: 'Draw',
  background: 'Page',
  layers: 'Layers',
  batch: 'Batch',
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
      case 'forge':
        return <ForgePanel studio={studio} />;
      case 'background':
        return <PagePanel studio={studio} notify={notify} />;
      case 'batch':
        return <BatchPanel studio={studio} notify={notify} />;
      case 'layers':
        return <LayersPanel studio={studio} />;
    }
    // The studio's version is in the dependency list so panels showing live data stay current.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, studio, notify, studio.version]);
  return body;
}
