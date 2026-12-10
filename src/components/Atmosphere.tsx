import { useEffect, type ReactNode } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

/** The page colour, a few slow soft shadows, a hairline grid and film grain. */
export function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-paper" />
      <div className="ambient ambient-a -left-[18vw] -top-[22vh] h-[78vw] w-[78vw] max-h-[1100px] max-w-[1100px]" />
      <div className="ambient ambient-b -right-[24vw] top-[24vh] h-[64vw] w-[64vw] max-h-[900px] max-w-[900px] opacity-80" />
      <div className="ambient ambient-c bottom-[-30vh] left-[22vw] h-[56vw] w-[56vw] max-h-[820px] max-w-[820px] opacity-70" />
      <div className="hairline-grid absolute inset-0" />
      <div className="grain absolute inset-0" />
    </div>
  );
}

/** A soft light that trails the cursor on the black theme. On white it is switched off. */
export function CursorLight() {
  const reduce = useReducedMotion();
  const x = useMotionValue(-2000);
  const y = useMotionValue(-2000);
  const springCfg = { stiffness: 140, damping: 26, mass: 0.5 };
  const sx = useSpring(x, springCfg);
  const sy = useSpring(y, springCfg);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [x, y]);

  return (
    <motion.div
      aria-hidden
      style={{ x: reduce ? x : sx, y: reduce ? y : sy }}
      className="pointer-events-none fixed left-0 top-0 z-[1] -ml-[380px] -mt-[380px] h-[760px] w-[760px] rounded-full bg-[radial-gradient(circle,var(--cursor-glow)_0%,transparent_62%)] will-change-transform"
    />
  );
}

export function LogoMark({ className = '', label = 'Khayalume — خَيَالُوم' }: { className?: string; label?: string }) {
  const cls = `logo-mark inline-block shrink-0 ${className}`;
  return label ? <span role="img" aria-label={label} className={cls} /> : <span aria-hidden className={cls} />;
}

/** Thin corner marks for a card. */
export function Corners({ size = 14, inset = 10 }: { size?: number; inset?: number }) {
  const base = 'pointer-events-none absolute border-accent/70';
  const s = { width: size, height: size };
  return (
    <span aria-hidden>
      <span className={`${base} border-l border-t`} style={{ ...s, left: inset, top: inset }} />
      <span className={`${base} border-r border-t`} style={{ ...s, right: inset, top: inset }} />
      <span className={`${base} border-b border-l`} style={{ ...s, left: inset, bottom: inset }} />
      <span className={`${base} border-b border-r`} style={{ ...s, right: inset, bottom: inset }} />
      <span className="pointer-events-none absolute size-[3px] rotate-45 bg-accent/80" style={{ left: inset - 4, top: inset - 4 }} />
      <span className="pointer-events-none absolute size-[3px] rotate-45 bg-accent/80" style={{ right: inset - 4, bottom: inset - 4 }} />
    </span>
  );
}

export function Eyebrow({ numeral, children }: { numeral: string; children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-accent/90">
      <span className="font-display text-base normal-case italic tracking-normal text-accent">{numeral}</span>
      <span className="h-px w-10 bg-gradient-to-r from-accent/70 to-transparent" />
      {children}
    </p>
  );
}
