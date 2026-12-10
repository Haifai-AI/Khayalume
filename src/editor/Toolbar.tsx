import {
  AlignCenter,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignJustify,
  AlignLeft,
  AlignRight,
  AlignStartHorizontal,
  AlignStartVertical,
  ArrowDownToLine,
  ArrowUpToLine,
  Blend,
  Bold,
  CaseSensitive,
  ChevronDown,
  Copy,
  Crop,
  Grid3x3,
  FlipHorizontal2,
  FlipVertical2,
  Group as GroupIcon,
  Hand,
  ImageDown,
  Italic,
  Layers2,
  Lock,
  Minus,
  MoveDown,
  MoveUp,
  PencilLine,
  Plus,
  Rainbow,
  Rows3,
  Scaling,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  SquareDashed,
  Strikethrough,
  Trash2,
  Underline,
  Ungroup,
  Unlock,
  WholeWord,
} from 'lucide-react';
import { useState } from 'react';
import {
  ActiveSelection,
  BLEND_MODES,
  FILTER_PRESETS,
  MASK_IDS,
  maskPath,
  FabricImage,
  Group,
  NO_ADJUST,
  Rect,
  Textbox,
  type AlignDir,
  type FabricObject,
  type OrderDir,
  type Overlay,
  type Studio,
} from './core';
import { FONTS, requestAllFonts } from './library';
import { ColorField, ColorGrid, Divider, IconBtn, Label, NumberField, Popover, Range, Segmented, Switch } from './ui';

const QUICK = ['#000000', '#FFFFFF', '#FFF3E6', '#CDAA7D', '#641C34', '#C2557A', '#4FA387', '#6A8BE0'];
const ALIGN_ICON = { left: AlignLeft, center: AlignCenter, right: AlignRight, justify: AlignJustify } as const;
const ALIGN_NEXT = { left: 'center', center: 'right', right: 'justify', justify: 'left' } as const;

const ORDER: { dir: OrderDir; label: string; Icon: typeof MoveUp }[] = [
  { dir: 'forward', label: 'Forward', Icon: MoveUp },
  { dir: 'backward', label: 'Backward', Icon: MoveDown },
  { dir: 'front', label: 'To front', Icon: ArrowUpToLine },
  { dir: 'back', label: 'To back', Icon: ArrowDownToLine },
];

const ALIGN: { dir: AlignDir; label: string; Icon: typeof MoveUp }[] = [
  { dir: 'left', label: 'Left', Icon: AlignStartVertical },
  { dir: 'center', label: 'Centre', Icon: AlignCenterVertical },
  { dir: 'right', label: 'Right', Icon: AlignEndVertical },
  { dir: 'top', label: 'Top', Icon: AlignStartHorizontal },
  { dir: 'middle', label: 'Middle', Icon: AlignCenterHorizontal },
  { dir: 'bottom', label: 'Bottom', Icon: AlignEndHorizontal },
];

function TextTools({ studio, t }: { studio: Studio; t: Textbox }) {
  const bold = t.fontWeight === 'bold' || Number(t.fontWeight) >= 600;
  const size = Math.round(t.fontSize);
  const setSize = (v: number) => studio.update({ fontSize: Math.min(2000, Math.max(4, Math.round(v))) });
  const align = (t.textAlign in ALIGN_ICON ? t.textAlign : 'left') as keyof typeof ALIGN_ICON;
  const AlignIcon = ALIGN_ICON[align];
  return (
    <>
      <Popover
        label="Font"
        width={250}
        onOpen={requestAllFonts}
        buttonClass="w-[150px] justify-between border border-accent/20 px-2.5"
        button={
          <>
            <span className="truncate" style={{ fontFamily: `"${t.fontFamily}"` }}>
              {t.fontFamily}
            </span>
            <ChevronDown className="size-3.5 shrink-0 opacity-70" />
          </>
        }
      >
        {(close) => (
          <ul>
            {FONTS.map((f, i) => (
              <li key={f.name}>
                {(i === 0 || FONTS[i - 1].group !== f.group) && (
                  <div className={i ? 'mt-2' : ''}>
                    <Label>{f.group}</Label>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    void studio.setFont(f.name);
                    close();
                  }}
                  style={{ fontFamily: `"${f.name}"` }}
                  className={`block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-[17px] leading-tight hover:bg-ink/10 ${
                    t.fontFamily === f.name ? 'bg-accent/20 text-accent-hi' : ''
                  }`}
                >
                  {f.group === 'Arabic' ? `${f.name} · خيال` : f.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Popover>
      <div className="flex shrink-0 items-center rounded-lg border border-accent/20">
        <IconBtn label="Smaller" onClick={() => setSize(size - (size > 40 ? 4 : 1))} className="min-w-8 px-1">
          <Minus className="size-3.5" />
        </IconBtn>
        <input
          aria-label="Font size"
          inputMode="numeric"
          key={size}
          defaultValue={size}
          onBlur={(e) => +e.target.value > 0 && +e.target.value !== size && setSize(+e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className="h-9 w-11 bg-transparent text-center text-[13px] text-ink outline-none"
        />
        <IconBtn label="Larger" onClick={() => setSize(size + (size >= 40 ? 4 : 1))} className="min-w-8 px-1">
          <Plus className="size-3.5" />
        </IconBtn>
      </div>
      <ColorField label="Text colour" value={t.fill} gradients onChange={(c, done) => studio.update({ fill: c || '#000000' }, done)} />
      <IconBtn label="Bold" active={bold} onClick={() => studio.update({ fontWeight: bold ? 400 : 700 })}>
        <Bold className="size-4" />
      </IconBtn>
      <IconBtn label="Italic" active={t.fontStyle === 'italic'} onClick={() => studio.update({ fontStyle: t.fontStyle === 'italic' ? 'normal' : 'italic' })}>
        <Italic className="size-4" />
      </IconBtn>
      <IconBtn label="Underline" active={!!t.underline} onClick={() => studio.update({ underline: !t.underline })}>
        <Underline className="size-4" />
      </IconBtn>
      <IconBtn label="Strikethrough" active={!!t.linethrough} onClick={() => studio.update({ linethrough: !t.linethrough })}>
        <Strikethrough className="size-4" />
      </IconBtn>
      <IconBtn label={`Alignment: ${align}`} onClick={() => studio.update({ textAlign: ALIGN_NEXT[align] })}>
        <AlignIcon className="size-4" />
      </IconBtn>
      <Popover label="Spacing" button={<WholeWord className="size-4" />}>
        <Range label="Letter spacing" value={t.charSpacing} min={-80} max={800} step={10} onChange={(v, done) => studio.update({ charSpacing: v }, done)} />
        <Range label="Line height" value={t.lineHeight} min={0.6} max={2.6} step={0.02} format={(v) => v.toFixed(2)} onChange={(v, done) => studio.update({ lineHeight: v }, done)} />
      </Popover>
      <Popover label="Letter case" width={200} button={<CaseSensitive className="size-4" />}>
        {(close) => (
          <ul className="text-[13px]">
            {(
              [
                ['upper', 'UPPER CASE'],
                ['lower', 'lower case'],
                ['title', 'Title Case'],
              ] as const
            ).map(([mode, label]) => (
              <li key={mode}>
                <button type="button" onClick={() => { studio.setCase(mode); close(); }} className="block w-full rounded-lg px-2.5 py-2 text-left hover:bg-ink/10">
                  {label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Popover>
      <Popover label="Curve the text" button={<Rainbow className="size-4" />}>
        <Range label="Curve" value={t.curve ?? 0} min={-100} max={100} format={(v) => (v ? `${v > 0 ? '+' : ''}${Math.round(v)}` : 'Straight')} onChange={(v, done) => studio.setCurve(Math.abs(v) < 4 ? 0 : v, done)} />
        <p className="mt-1 text-[11px] leading-snug text-ink/65">Right of centre arches the line, left of centre makes it smile. At either end it closes into a ring.</p>
      </Popover>
      <IconBtn label="Edit text" onClick={() => studio.editText()}>
        <PencilLine className="size-4" />
        <span className="hidden lg:inline">Edit</span>
      </IconBtn>
    </>
  );
}

function ShapeTools({ studio, o }: { studio: Studio; o: FabricObject }) {
  const isGroup = o instanceof Group;
  const strokeOnly = !isGroup && !o.fill && !!o.stroke;
  const sw = o.stroke ? (o.strokeWidth ?? 0) : 0;
  const dash = o.strokeDashArray?.length ? (o.strokeDashArray[0] <= 2 ? 'dotted' : 'dashed') : 'solid';
  const setDash = (kind: string) => {
    const w = Math.max(sw, 2);
    studio.update({ strokeDashArray: kind === 'solid' ? null : kind === 'dashed' ? [w * 4, w * 3] : [1, w * 2.6], strokeLineCap: kind === 'dotted' ? 'round' : 'butt' });
  };
  return (
    <>
      <ColorField label="Colour" value={studio.colorOf(o)} gradients={!strokeOnly && !isGroup} onChange={(c, done) => studio.setColor(c || '#000000', done)} />
      {!isGroup && (
        <Popover label={strokeOnly ? 'Line style' : 'Border'} button={<SquareDashed className="size-4" />}>
          <Range
            label={strokeOnly ? 'Weight' : 'Border weight'}
            value={sw}
            min={strokeOnly ? 1 : 0}
            max={60}
            onChange={(v, done) => studio.update({ strokeWidth: v, stroke: o.stroke || '#1A060D', strokeUniform: true }, done)}
          />
          <div className="mt-1 grid grid-cols-3 gap-1.5">
            {['solid', 'dashed', 'dotted'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setDash(k)}
                className={`rounded-lg border px-2 py-1.5 text-xs capitalize ${dash === k ? 'border-accent bg-accent/20 text-accent-hi' : 'border-accent/20 hover:bg-ink/10'}`}
              >
                {k}
              </button>
            ))}
          </div>
          {!strokeOnly && (
            <>
              <div className="mt-3">
                <Label>Border colour</Label>
              </div>
              <ColorGrid value={o.stroke} colors={QUICK} onChange={(c, done) => studio.update({ stroke: c || '#1A060D', strokeWidth: Math.max(sw, 4), strokeUniform: true }, done)} />
            </>
          )}
        </Popover>
      )}
      {o instanceof Rect && (
        <Popover label="Corner rounding" button={<Scaling className="size-4" />}>
          <Range
            label="Corner radius"
            value={o.rx ?? 0}
            min={0}
            max={Math.round(Math.min(o.width, o.height) / 2)}
            onChange={(v, done) => studio.update({ rx: v, ry: v }, done)}
          />
        </Popover>
      )}
    </>
  );
}

function ImageTools({ studio, img }: { studio: Studio; img: FabricImage }) {
  const adj = { ...NO_ADJUST, ...img.adj };
  const pct = (v: number) => `${v > 0 ? '+' : ''}${Math.round(v * 100)}`;
  return (
    <>
      <Popover label="Filters and adjustments" width={280} button={<><SlidersHorizontal className="size-4" /><span className="hidden sm:inline">Adjust</span></>}>
        <Label>Filter</Label>
        <div className="grid grid-cols-3 gap-1.5">
          {FILTER_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => studio.setImageAdjust({ preset: p.id })}
              className={`rounded-lg border px-2 py-1.5 text-xs ${adj.preset === p.id ? 'border-accent bg-accent/20 text-accent-hi' : 'border-accent/20 hover:bg-ink/10'}`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <div className="mt-3">
          <Range label="Brightness" value={adj.brightness} min={-0.6} max={0.6} step={0.02} format={pct} onChange={(v, done) => studio.setImageAdjust({ brightness: v }, done)} />
          <Range label="Contrast" value={adj.contrast} min={-0.6} max={0.6} step={0.02} format={pct} onChange={(v, done) => studio.setImageAdjust({ contrast: v }, done)} />
          <Range label="Saturation" value={adj.saturation} min={-1} max={1} step={0.02} format={pct} onChange={(v, done) => studio.setImageAdjust({ saturation: v }, done)} />
          <Range label="Blur" value={adj.blur} min={0} max={1} step={0.02} format={pct} onChange={(v, done) => studio.setImageAdjust({ blur: v }, done)} />
        </div>
        <button type="button" onClick={() => studio.setImageAdjust({ ...NO_ADJUST })} className="mt-2 w-full rounded-lg border border-accent/25 py-1.5 text-xs hover:bg-ink/10">
          Reset
        </button>
      </Popover>
      <Popover label="Crop" button={<><Crop className="size-4" /><span className="hidden lg:inline">Crop</span></>}>
        {(() => {
          const crop = studio.imageCrop(img);
          const pc = (v: number) => `${Math.round(v * 100)}%`;
          return (
            <>
              <Range label="Trim left" value={crop.l} min={0} max={0.9} step={0.005} format={pc} onChange={(v, done) => studio.setImageCrop({ l: v }, done)} />
              <Range label="Trim right" value={crop.r} min={0} max={0.9} step={0.005} format={pc} onChange={(v, done) => studio.setImageCrop({ r: v }, done)} />
              <Range label="Trim top" value={crop.t} min={0} max={0.9} step={0.005} format={pc} onChange={(v, done) => studio.setImageCrop({ t: v }, done)} />
              <Range label="Trim bottom" value={crop.b} min={0} max={0.9} step={0.005} format={pc} onChange={(v, done) => studio.setImageCrop({ b: v }, done)} />
              <button type="button" onClick={() => studio.setImageCrop({ l: 0, t: 0, r: 0, b: 0 })} className="mt-2 w-full rounded-lg border border-accent/25 py-1.5 text-xs hover:bg-ink/10">
                Show the whole picture
              </button>
            </>
          );
        })()}
      </Popover>
      <Popover label="Cut to a shape" width={276} button={<><Shapes className="size-4" /><span className="hidden xl:inline">Shape</span></>}>
        <Label>Cut the picture to a shape</Label>
        <div className="grid grid-cols-5 gap-1.5">
          <button type="button" onClick={() => studio.setImageMask('')} className={`aspect-square rounded-lg border text-[10px] ${!img.mask ? 'border-accent bg-accent/20 text-accent-hi' : 'border-accent/20 hover:bg-ink/10'}`}>
            None
          </button>
          {MASK_IDS.map((id) => {
            const m = maskPath(id);
            if (!m) return null;
            return (
              <button key={id} type="button" aria-label={`Cut to ${id}`} onClick={() => studio.setImageMask(id)} className={`grid aspect-square place-items-center rounded-lg border ${img.mask === id ? 'border-accent bg-accent/20 text-accent-hi' : 'border-accent/20 text-ink/80 hover:bg-ink/10'}`}>
                <svg viewBox={`-6 -6 ${m.box + 12} ${m.box + 12}`} className="size-7" aria-hidden>
                  <path d={m.d} fill="currentColor" />
                </svg>
              </button>
            );
          })}
        </div>
      </Popover>
      <Popover label="Round the corners" button={<Scaling className="size-4" />}>
        <Range label="Corner rounding" value={img.round ?? 0} min={0} max={0.5} step={0.01} format={(v) => `${Math.round(v * 200)}%`} onChange={(v, done) => studio.setImageRound(v, done)} />
        <p className="mt-1 text-[11px] leading-snug text-ink/65">100% turns a square image into a circle.</p>
      </Popover>
      <IconBtn label="Use as page background" onClick={() => studio.imageToBackground()}>
        <ImageDown className="size-4" />
        <span className="hidden xl:inline">Set as background</span>
      </IconBtn>
    </>
  );
}

function Effects({ studio, o }: { studio: Studio; o: FabricObject }) {
  const sh = o.shadow;
  const base = Math.min(studio.w, studio.h);
  const text = o instanceof Textbox ? o : null;
  return (
    <Popover label="Effects" width={270} button={<Sparkles className="size-4" />}>
      <div className="flex items-center justify-between">
        <Label>Shadow</Label>
        <button
          type="button"
          role="switch"
          aria-checked={!!sh}
          aria-label="Shadow"
          onClick={() => studio.setShadow(!sh)}
          className={`relative h-5 w-9 rounded-full transition-colors ${sh ? 'bg-accent' : 'bg-ink/20'}`}
        >
          <span className={`absolute top-0.5 size-4 rounded-full bg-paper shadow-sm transition-all ${sh ? 'left-[18px]' : 'left-0.5'}`} />
        </button>
      </div>
      {sh && (
        <>
          <Range label="Blur" value={sh.blur} min={0} max={base * 0.08} onChange={(v, done) => studio.setShadow(true, { blur: v }, done)} />
          <Range label="Offset" value={sh.offsetY} min={-base * 0.05} max={base * 0.05} onChange={(v, done) => studio.setShadow(true, { offsetY: v, offsetX: v / 2 }, done)} />
          <ColorGrid
            value={sh.color}
            colors={['rgba(0,0,0,0.35)', 'rgba(0,0,0,0.7)', '#641C34', '#CDAA7D', '#C2557A', '#6A8BE0', '#4FA387', '#FFFFFF']}
            onChange={(c, done) => typeof c === 'string' && c && studio.setShadow(true, { color: c }, done)}
          />
        </>
      )}
      {text && (
        <>
          <div className="mt-4">
            <Label>Outline</Label>
          </div>
          <Range
            label="Thickness"
            value={text.stroke ? text.strokeWidth : 0}
            min={0}
            max={Math.max(4, Math.round(text.fontSize * 0.12))}
            step={0.5}
            format={(v) => v.toFixed(1)}
            onChange={(v, done) => studio.update({ strokeWidth: v, stroke: v ? text.stroke || '#CDAA7D' : null, paintFirst: 'stroke' }, done)}
          />
          <ColorGrid value={text.stroke} colors={QUICK} onChange={(c, done) => studio.update({ stroke: c || null, strokeWidth: c ? Math.max(text.strokeWidth, 2) : 0, paintFirst: 'stroke' }, done)} />
          <div className="mt-4">
            <Label>Highlight</Label>
          </div>
          <ColorGrid value={text.textBackgroundColor} allowNone colors={['#FDE68A', '#F9A8D4', '#CDAA7D', '#FFF3E6', '#A5B4FC', '#BBF7D0', '#000000']} onChange={(c, done) => studio.update({ textBackgroundColor: c }, done)} />
        </>
      )}
    </Popover>
  );
}

function Inspector({ studio, o }: { studio: Studio; o: FabricObject }) {
  const f = studio.frame(o);
  return (
    <>
      <Label>Exact position and size</Label>
      <div className="grid grid-cols-2 gap-1.5">
        <NumberField label="X" value={f.x} onCommit={(x) => studio.setFrame({ x })} />
        <NumberField label="Y" value={f.y} onCommit={(y) => studio.setFrame({ y })} />
        <NumberField label="W" value={f.w} onCommit={(w) => studio.setFrame({ w })} />
        <NumberField label="H" value={f.h} onCommit={(h) => studio.setFrame({ h })} />
        <NumberField label="Turn" value={f.angle} suffix="°" onCommit={(angle) => studio.setFrame({ angle })} />
      </div>
    </>
  );
}

/** Turn the selection into a grid or a ring of copies. */
function RepeatMenu({ studio }: { studio: Studio }) {
  const [kind, setKind] = useState<'grid' | 'ring'>('ring');
  const [cols, setCols] = useState(4);
  const [rows, setRows] = useState(3);
  const [gap, setGap] = useState(0.2);
  const [count, setCount] = useState(8);
  const [radius, setRadius] = useState(0.22);
  const [spin, setSpin] = useState(true);
  const dots =
    kind === 'grid'
      ? Array.from({ length: cols * rows }, (_, i) => ({ x: 50 + ((i % cols) - (cols - 1) / 2) * Math.min(14, 80 / cols), y: 32 + (Math.floor(i / cols) - (rows - 1) / 2) * Math.min(10, 52 / rows) }))
      : Array.from({ length: count }, (_, i) => ({ x: 50 + 24 * Math.cos((i / count) * Math.PI * 2 - Math.PI / 2), y: 32 + 24 * Math.sin((i / count) * Math.PI * 2 - Math.PI / 2) }));
  return (
    <Popover label="Repeat" width={270} button={<><Grid3x3 className="size-4" /><span className="hidden xl:inline">Repeat</span></>}>
      {(close) => (
        <>
          <Segmented
            value={kind}
            options={[
              { id: 'ring', label: 'In a ring' },
              { id: 'grid', label: 'In a grid' },
            ]}
            onChange={setKind}
          />
          <svg viewBox="0 0 100 64" className="my-2 h-20 w-full rounded-lg bg-paper/50" aria-hidden>
            {dots.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={kind === 'grid' ? 2.4 : 2.8} fill="currentColor" />
            ))}
          </svg>
          {kind === 'grid' ? (
            <>
              <Range label="Columns" value={cols} min={1} max={12} onChange={(v) => setCols(v)} />
              <Range label="Rows" value={rows} min={1} max={12} onChange={(v) => setRows(v)} />
              <Range label="Gap" value={gap} min={-0.5} max={2} step={0.02} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => setGap(v)} />
            </>
          ) : (
            <>
              <Range label="Copies" value={count} min={2} max={36} onChange={(v) => setCount(v)} />
              <Range label="Ring size" value={radius} min={0.04} max={0.5} step={0.005} format={(v) => `${Math.round(v * 100)}%`} onChange={(v) => setRadius(v)} />
              <Switch label="Turn each copy to face outward" checked={spin} onChange={setSpin} />
            </>
          )}
          <button
            type="button"
            onClick={() => {
              void studio.repeat(kind === 'grid' ? { kind, cols, rows, gap } : { kind, count, radius, spin });
              close();
            }}
            className="btn-main mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-lg text-xs font-semibold"
          >
            <Rows3 className="size-4" /> Make the copies
          </button>
          <p className="mt-2 text-[11px] leading-snug text-ink/65">The copies arrive as one group. Ungroup it to change a single piece.</p>
        </>
      )}
    </Popover>
  );
}

const OVERLAYS: { id: Overlay; label: string }[] = [
  { id: 'none', label: 'Off' },
  { id: 'thirds', label: 'Thirds' },
  { id: 'columns', label: 'Columns' },
  { id: 'grid', label: 'Grid' },
  { id: 'margins', label: 'Margins' },
];

export function Toolbar({ studio }: { studio: Studio }) {
  const a = studio.active();
  const objs = studio.actives();
  const o = objs[0];
  const multi = a instanceof ActiveSelection;
  const allText = objs.length > 0 && objs.every((x) => x instanceof Textbox);
  const locked = objs.length > 0 && objs.every((x) => x.locked);

  if (!o || !a) {
    return (
      <div className="ed-scroll flex h-12 shrink-0 items-center gap-1 overflow-x-auto border-b border-accent/15 bg-raised px-3">
        <ColorField label="Page background" value={studio.background} allowNone gradients onChange={(c) => studio.setBackground(c)} />
        <span className="shrink-0 px-1 text-[13px] text-ink/70">Page colour</span>
        <IconBtn label="Transparent page: nothing behind your design" active={!studio.background} onClick={() => studio.setBackground(studio.background ? '' : '#FFFFFF')}>
          <SquareDashed className="size-4" />
          <span className="hidden sm:inline">Transparent</span>
        </IconBtn>
        <Divider />
        <Popover label="Layout guides" width={230} button={<><Grid3x3 className="size-4" /><span className="hidden sm:inline">Guides</span></>}>
          <Label>Guides on screen only</Label>
          <Segmented cols={3} value={studio.overlay} options={OVERLAYS.map((x) => ({ id: x.id, label: x.label }))} onChange={(v) => studio.setOverlay(v)} />
          <p className="mt-2 text-[11px] leading-snug text-ink/65">Guides help you line things up. They never appear in an export.</p>
        </Popover>
        <IconBtn label="Hand tool: drag to move around" active={studio.hand} onClick={() => studio.setHand(!studio.hand)}>
          <Hand className="size-4" />
          <span className="hidden sm:inline">Move view</span>
        </IconBtn>
        <span className="ml-auto hidden shrink-0 pl-3 text-xs text-ink/65 md:block">
          {studio.picking ? 'Click anywhere on the page to pick its colour' : studio.drawing ? 'Drawing. Open another panel to stop.' : 'Select anything on the page to edit it'}
        </span>
      </div>
    );
  }

  return (
    <div className="ed-scroll flex h-12 shrink-0 items-center gap-1 overflow-x-auto border-b border-accent/15 bg-raised pl-3 pr-2">
      {locked ? (
        <span className="shrink-0 px-1 text-[13px] text-ink/70">Locked</span>
      ) : (
        <>
          {allText ? <TextTools studio={studio} t={o as Textbox} /> : !multi && o instanceof FabricImage ? <ImageTools studio={studio} img={o} /> : !multi ? <ShapeTools studio={studio} o={o} /> : <ColorField label="Colour" value={studio.colorOf(o)} onChange={(c, done) => studio.setColor(c || '#000000', done)} />}
          <Divider />
          <Effects studio={studio} o={o} />
          <Popover label="Opacity and blending" width={270} button={<Blend className="size-4" />}>
            <Range label="Opacity" value={Math.round((o.opacity ?? 1) * 100)} min={0} max={100} format={(v) => `${v}%`} onChange={(v, done) => studio.update({ opacity: v / 100 }, done)} />
            <div className="mt-2">
              <Label>Blend with what is underneath</Label>
            </div>
            <Segmented cols={3} value={(o.globalCompositeOperation || 'source-over') as GlobalCompositeOperation} options={BLEND_MODES.map((m) => ({ id: m.id, label: m.name }))} onChange={(v) => studio.update({ globalCompositeOperation: v })} />
          </Popover>
          <Popover label="Position" width={270} button={<><Layers2 className="size-4" /><span className="hidden sm:inline">Position</span></>}>
            <Inspector studio={studio} o={a} />
            <div className="mt-3">
              <Label>Layer order</Label>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {ORDER.map(({ dir, label, Icon }) => (
                <button key={dir} type="button" onClick={() => studio.order(dir)} className="flex items-center gap-2 rounded-lg border border-accent/20 px-2.5 py-2 text-xs hover:bg-ink/10">
                  <Icon className="size-4 text-accent" /> {label}
                </button>
              ))}
            </div>
            <div className="mt-3">
              <Label>Align to page</Label>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {ALIGN.map(({ dir, label, Icon }) => (
                <button key={dir} type="button" onClick={() => studio.align(dir)} className="flex items-center gap-1.5 rounded-lg border border-accent/20 px-2 py-2 text-xs hover:bg-ink/10">
                  <Icon className="size-4 shrink-0 text-accent" /> {label}
                </button>
              ))}
            </div>
            {multi && (
              <>
                <div className="mt-3">
                  <Label>Align to each other</Label>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {ALIGN.map(({ dir, label, Icon }) => (
                    <button key={dir} type="button" onClick={() => studio.alignSelection(dir)} className="flex items-center gap-1.5 rounded-lg border border-accent/20 px-2 py-2 text-xs hover:bg-ink/10">
                      <Icon className="size-4 shrink-0 text-accent" /> {label}
                    </button>
                  ))}
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  <button type="button" disabled={objs.length < 3} onClick={() => studio.distribute('x')} className="rounded-lg border border-accent/20 px-2 py-2 text-xs hover:bg-ink/10 disabled:opacity-35">
                    Even gaps across
                  </button>
                  <button type="button" disabled={objs.length < 3} onClick={() => studio.distribute('y')} className="rounded-lg border border-accent/20 px-2 py-2 text-xs hover:bg-ink/10 disabled:opacity-35">
                    Even gaps down
                  </button>
                </div>
              </>
            )}
          </Popover>
          <RepeatMenu studio={studio} />
          <IconBtn label="Flip horizontally" onClick={() => studio.flip('x')}>
            <FlipHorizontal2 className="size-4" />
          </IconBtn>
          <IconBtn label="Flip vertically" onClick={() => studio.flip('y')}>
            <FlipVertical2 className="size-4" />
          </IconBtn>
          {multi && (
            <IconBtn label="Group" onClick={() => studio.group()}>
              <GroupIcon className="size-4" />
              <span className="hidden sm:inline">Group</span>
            </IconBtn>
          )}
          {!multi && o instanceof Group && (
            <IconBtn label="Ungroup" onClick={() => studio.ungroup()}>
              <Ungroup className="size-4" />
              <span className="hidden sm:inline">Ungroup</span>
            </IconBtn>
          )}
        </>
      )}
      <span className="sticky right-0 ml-auto flex shrink-0 items-center gap-1 bg-raised pl-2 shadow-[-12px_0_12px_-4px_var(--color-raised)]">
        {!locked && (
          <IconBtn label="Duplicate" onClick={() => void studio.duplicate()}>
            <Copy className="size-4" />
          </IconBtn>
        )}
        <IconBtn label={locked ? 'Unlock' : 'Lock'} active={locked} onClick={() => studio.toggleLock()}>
          {locked ? <Lock className="size-4" /> : <Unlock className="size-4" />}
        </IconBtn>
        <IconBtn label="Delete" onClick={() => studio.remove()}>
          <Trash2 className="size-4" />
        </IconBtn>
      </span>
    </div>
  );
}
