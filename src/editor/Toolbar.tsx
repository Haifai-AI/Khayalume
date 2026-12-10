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
  ChevronDown,
  Copy,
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
  Scaling,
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
import {
  ActiveSelection,
  FILTER_PRESETS,
  FabricImage,
  Group,
  NO_ADJUST,
  Rect,
  Textbox,
  type AlignDir,
  type FabricObject,
  type OrderDir,
  type Studio,
} from './core';
import { FONTS, requestAllFonts } from './library';
import { ColorField, ColorGrid, Divider, IconBtn, Label, Popover, Range } from './ui';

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
        buttonClass="w-[150px] justify-between border border-gold/20 px-2.5"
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
                  className={`block w-full truncate rounded-lg px-2.5 py-1.5 text-left text-[17px] leading-tight hover:bg-ivory/10 ${
                    t.fontFamily === f.name ? 'bg-gold/20 text-gold-light' : ''
                  }`}
                >
                  {f.group === 'Arabic' ? `${f.name} · خيال` : f.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Popover>
      <div className="flex shrink-0 items-center rounded-lg border border-gold/20">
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
          className="h-9 w-11 bg-transparent text-center text-[13px] text-ivory outline-none"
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
                className={`rounded-lg border px-2 py-1.5 text-xs capitalize ${dash === k ? 'border-gold bg-gold/20 text-gold-light' : 'border-gold/20 hover:bg-ivory/10'}`}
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
              className={`rounded-lg border px-2 py-1.5 text-xs ${adj.preset === p.id ? 'border-gold bg-gold/20 text-gold-light' : 'border-gold/20 hover:bg-ivory/10'}`}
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
        <button type="button" onClick={() => studio.setImageAdjust({ ...NO_ADJUST })} className="mt-2 w-full rounded-lg border border-gold/25 py-1.5 text-xs hover:bg-ivory/10">
          Reset
        </button>
      </Popover>
      <Popover label="Round the corners" button={<Scaling className="size-4" />}>
        <Range label="Corner rounding" value={img.round ?? 0} min={0} max={0.5} step={0.01} format={(v) => `${Math.round(v * 200)}%`} onChange={(v, done) => studio.setImageRound(v, done)} />
        <p className="mt-1 text-[11px] leading-snug text-ivory/55">100% turns a square image into a circle.</p>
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
          className={`relative h-5 w-9 rounded-full transition-colors ${sh ? 'bg-gold' : 'bg-ivory/20'}`}
        >
          <span className={`absolute top-0.5 size-4 rounded-full bg-white transition-all ${sh ? 'left-[18px]' : 'left-0.5'}`} />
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

export function Toolbar({ studio }: { studio: Studio }) {
  const a = studio.active();
  const objs = studio.actives();
  const o = objs[0];
  const multi = a instanceof ActiveSelection;
  const allText = objs.length > 0 && objs.every((x) => x instanceof Textbox);
  const locked = objs.length > 0 && objs.every((x) => x.locked);

  if (!o || !a) {
    return (
      <div className="ed-scroll flex h-12 shrink-0 items-center gap-1 overflow-x-auto border-b border-gold/15 bg-[#22080F] px-3">
        <ColorField label="Page background" value={studio.background} allowNone gradients onChange={(c) => studio.setBackground(c)} />
        <span className="shrink-0 px-1 text-[13px] text-ivory/70">Background</span>
        <Divider />
        <IconBtn label="Hand tool: drag to move around" active={studio.hand} onClick={() => studio.setHand(!studio.hand)}>
          <Hand className="size-4" />
          <span className="hidden sm:inline">Move view</span>
        </IconBtn>
        <span className="ml-auto hidden shrink-0 pl-3 text-xs text-ivory/45 md:block">
          {studio.drawing ? 'Drawing — pick another tool to stop' : 'Select anything on the page to edit it'}
        </span>
      </div>
    );
  }

  return (
    <div className="ed-scroll flex h-12 shrink-0 items-center gap-1 overflow-x-auto border-b border-gold/15 bg-[#22080F] pl-3 pr-2">
      {locked ? (
        <span className="shrink-0 px-1 text-[13px] text-ivory/70">Locked</span>
      ) : (
        <>
          {allText ? <TextTools studio={studio} t={o as Textbox} /> : !multi && o instanceof FabricImage ? <ImageTools studio={studio} img={o} /> : !multi ? <ShapeTools studio={studio} o={o} /> : <ColorField label="Colour" value={studio.colorOf(o)} onChange={(c, done) => studio.setColor(c || '#000000', done)} />}
          <Divider />
          <Effects studio={studio} o={o} />
          <Popover label="Transparency" button={<Blend className="size-4" />}>
            <Range label="Opacity" value={Math.round((o.opacity ?? 1) * 100)} min={0} max={100} format={(v) => `${v}%`} onChange={(v, done) => studio.update({ opacity: v / 100 }, done)} />
          </Popover>
          <Popover label="Position" width={250} button={<><Layers2 className="size-4" /><span className="hidden sm:inline">Position</span></>}>
            <Label>Layer order</Label>
            <div className="grid grid-cols-2 gap-1.5">
              {ORDER.map(({ dir, label, Icon }) => (
                <button key={dir} type="button" onClick={() => studio.order(dir)} className="flex items-center gap-2 rounded-lg border border-gold/20 px-2.5 py-2 text-xs hover:bg-ivory/10">
                  <Icon className="size-4 text-gold" /> {label}
                </button>
              ))}
            </div>
            <div className="mt-3">
              <Label>Align to page</Label>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {ALIGN.map(({ dir, label, Icon }) => (
                <button key={dir} type="button" onClick={() => studio.align(dir)} className="flex items-center gap-1.5 rounded-lg border border-gold/20 px-2 py-2 text-xs hover:bg-ivory/10">
                  <Icon className="size-4 shrink-0 text-gold" /> {label}
                </button>
              ))}
            </div>
          </Popover>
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
      <span className="sticky right-0 ml-auto flex shrink-0 items-center gap-1 bg-[#22080F] pl-2 shadow-[-12px_0_12px_-4px_#22080F]">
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
