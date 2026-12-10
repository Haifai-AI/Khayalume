import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Ban } from 'lucide-react';
import { fillCss, makeGradient, type Fill } from './core';
import { GRADIENTS, PALETTE } from './library';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function IconBtn({
  label,
  active,
  disabled,
  onClick,
  children,
  className = '',
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 text-[13px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-30 ${
        active ? 'bg-gold/25 text-gold-light' : 'text-ivory/85 hover:bg-ivory/10 hover:text-ivory'
      } ${className}`}
    >
      {children}
    </button>
  );
}

export const Divider = () => <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-gold/20" />;

/**
 * A button with a floating panel. The panel is portalled to <body> and positioned with fixed
 * coordinates, so it is never clipped by the scrolling toolbar it was opened from.
 */
export function Popover({
  label,
  button,
  buttonClass = '',
  width = 264,
  onOpen,
  children,
}: {
  label: string;
  button: ReactNode;
  buttonClass?: string;
  width?: number;
  onOpen?: () => void;
  children: ReactNode | ((close: () => void) => ReactNode);
}) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number; maxH: number; width: number } | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const r = btn.current?.getBoundingClientRect();
      if (!r) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = Math.min(width, vw - 16);
      const below = vh - r.bottom - 16;
      const above = r.top - 16;
      const down = below >= 260 || below >= above;
      setPos({
        left: clamp(r.left, 8, vw - w - 8),
        top: down ? r.bottom + 8 : undefined,
        bottom: down ? undefined : vh - r.top + 8,
        maxH: Math.max(140, down ? below : above),
        width: w,
      });
    };
    place();
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation(); // close the menu only: the selection on the page stays
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', key);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('pointerdown', away, true);
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', place);
    };
  }, [open, width]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        ref={btn}
        type="button"
        title={label}
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        className={`flex h-9 min-w-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2 text-[13px] font-medium transition-colors ${
          open ? 'bg-gold/25 text-gold-light' : 'text-ivory/85 hover:bg-ivory/10 hover:text-ivory'
        } ${buttonClass}`}
      >
        {button}
      </button>
      {open &&
        pos &&
        createPortal(
          <div
            ref={panel}
            role="dialog"
            aria-label={label}
            style={{ left: pos.left, top: pos.top, bottom: pos.bottom, width: pos.width, maxHeight: pos.maxH }}
            className="ed-scroll fixed z-[80] overflow-y-auto rounded-2xl border border-gold/25 bg-[#2A0B16] p-3 text-ivory shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)]"
          >
            {typeof children === 'function' ? children(close) : children}
          </div>,
          document.body,
        )}
    </>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold/80">{children}</p>;
}

/** A range slider. `done` is true when the drag ends, which is when an undo step is recorded. */
export function Range({
  label,
  value,
  min,
  max,
  step = 1,
  format = (v) => `${Math.round(v)}`,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
  onChange: (v: number, done: boolean) => void;
}) {
  return (
    <label className="block py-1.5">
      <span className="mb-1.5 flex items-center justify-between text-xs text-ivory/80">
        {label}
        <span className="font-mono text-[11px] text-gold-light">{format(value)}</span>
      </span>
      <input
        type="range"
        className="ed-range w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value, false)}
        onPointerUp={(e) => onChange(+e.currentTarget.value, true)}
        onKeyUp={(e) => onChange(+e.currentTarget.value, true)}
      />
    </label>
  );
}

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Swatches, a custom picker and a hex field. Gradients and "none" are optional. */
export function ColorGrid({
  value,
  onChange,
  allowNone,
  gradients,
  colors = PALETTE,
}: {
  value: unknown;
  onChange: (fill: Fill | '', done: boolean) => void;
  allowNone?: boolean;
  gradients?: boolean;
  colors?: string[];
}) {
  const solid = typeof value === 'string' && HEX.test(value) ? (value.startsWith('#') ? value : `#${value}`) : '#cdaa7d';
  const [hex, setHex] = useState<string | null>(null);
  const applyHex = (raw: string) => {
    if (HEX.test(raw.trim())) onChange(raw.trim().startsWith('#') ? raw.trim() : `#${raw.trim()}`, true);
    setHex(null);
  };
  return (
    <div>
      <div className="grid grid-cols-8 gap-1.5">
        {allowNone && (
          <button
            type="button"
            title="None"
            aria-label="No colour"
            onClick={() => onChange('', true)}
            className={`grid aspect-square place-items-center rounded-md border border-gold/30 text-ivory/70 hover:border-gold ${!value ? 'ring-2 ring-gold' : ''}`}
          >
            <Ban className="size-3.5" />
          </button>
        )}
        {colors.map((c) => (
          <button
            key={c}
            type="button"
            title={c}
            aria-label={`Colour ${c}`}
            onClick={() => onChange(c, true)}
            style={{ background: c }}
            className={`aspect-square rounded-md border border-ivory/15 transition-transform hover:scale-110 ${
              typeof value === 'string' && value.toLowerCase() === c.toLowerCase() ? 'ring-2 ring-gold ring-offset-1 ring-offset-[#2A0B16]' : ''
            }`}
          />
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        <label className="relative grid size-9 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-lg border border-gold/30" title="Custom colour">
          <span className="absolute inset-0 bg-[conic-gradient(from_0deg,#f43f5e,#f59e0b,#84cc16,#14b8a6,#3b82f6,#a855f7,#f43f5e)]" />
          <span className="relative size-4 rounded-full border-2 border-white" style={{ background: solid }} />
          <input
            type="color"
            aria-label="Custom colour"
            className="absolute inset-0 cursor-pointer opacity-0"
            value={solid.length === 4 ? `#${solid[1]}${solid[1]}${solid[2]}${solid[2]}${solid[3]}${solid[3]}` : solid}
            onChange={(e) => onChange(e.target.value, false)}
            onBlur={(e) => onChange(e.target.value, true)}
          />
        </label>
        <input
          aria-label="Hex colour"
          spellCheck={false}
          className="ed-input h-9 min-w-0 flex-1 font-mono uppercase"
          value={hex ?? (typeof value === 'string' ? value : 'Gradient')}
          onChange={(e) => setHex(e.target.value)}
          onBlur={(e) => hex !== null && applyHex(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && applyHex(e.currentTarget.value)}
        />
      </div>
      {gradients && (
        <>
          <div className="mt-3">
            <Label>Gradients</Label>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {GRADIENTS.map((g) => (
              <button
                key={g.name}
                type="button"
                title={g.name}
                aria-label={`${g.name} gradient`}
                onClick={() => onChange(makeGradient(g), true)}
                style={{ background: `linear-gradient(${g.angle}deg, ${g.stops.join(', ')})` }}
                className="aspect-square rounded-md border border-ivory/15 transition-transform hover:scale-110"
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** A colour swatch button that opens the full colour grid. */
export function ColorField({
  label,
  value,
  onChange,
  allowNone,
  gradients,
}: {
  label: string;
  value: unknown;
  onChange: (fill: Fill | '', done: boolean) => void;
  allowNone?: boolean;
  gradients?: boolean;
}) {
  return (
    <Popover
      label={label}
      button={
        <span className="relative block size-6 overflow-hidden rounded-full border-2 border-ivory/80 bg-[repeating-conic-gradient(#fff_0_25%,#ccc_0_50%)] bg-[length:8px_8px]">
          <span className="absolute inset-0" style={{ background: fillCss(value) }} />
        </span>
      }
    >
      <Label>{label}</Label>
      <ColorGrid value={value} onChange={onChange} allowNone={allowNone} gradients={gradients} />
    </Popover>
  );
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-28 left-1/2 z-[90] -translate-x-1/2 rounded-full border border-gold/30 bg-[#2A0B16] px-4 py-2 text-[13px] text-ivory shadow-xl"
    >
      {message}
    </div>
  );
}
