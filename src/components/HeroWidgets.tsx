import type { ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion, useTransform, type MotionValue } from 'motion/react';
import { Check, Eye, Layers, Lock, MousePointer2, Spline } from 'lucide-react';
import { LAYERS, SWATCHES, type DisciplineId } from '../lib/disciplines';
import { EASE } from '../lib/motion';

interface FloatProps {
  mx: MotionValue<number>;
  my: MotionValue<number>;
  depth: number; // px of travel at the viewport edge; larger = nearer
  floatClass: string;
  delay: number;
  className: string;
  children: ReactNode;
}

/** Parallax shell: shifts opposite to the cursor (spring-smoothed upstream) and bobs gently. */
function Floating({ mx, my, depth, floatClass, delay, className, children }: FloatProps) {
  const x = useTransform(mx, (v) => v * -depth);
  const y = useTransform(my, (v) => v * -depth * 0.7);
  return (
    <motion.div
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.92, filter: 'blur(10px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
      transition={{ duration: 1.2, ease: EASE, delay }}
      className={`absolute z-20 hidden xl:block ${className}`}
    >
      <div className={floatClass}>{children}</div>
    </motion.div>
  );
}

interface WidgetsProps {
  mx: MotionValue<number>;
  my: MotionValue<number>;
  accent: string;
  setAccent: (hex: string) => void;
  discipline: DisciplineId;
}

export function HeroWidgets({ mx, my, accent, setAccent, discipline }: WidgetsProps) {
  const reduce = useReducedMotion();
  const active = SWATCHES.find((s) => s.hex === accent) ?? SWATCHES[0];

  return (
    <>
      {/* Live colour swatch — changes the accent of every canvas */}
      <Floating mx={mx} my={my} depth={26} floatClass="float-a" delay={0.9} className="left-[2.5%] top-[150px] 2xl:left-[5%]">
        <div className="glass w-[214px] rounded-2xl p-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold/85">Palette · Royal Atelier</p>
          <div className="mt-3 flex justify-between" role="radiogroup" aria-label="Accent colour">
            {SWATCHES.map((s) => (
              <button
                key={s.hex}
                role="radio"
                aria-checked={s.hex === accent}
                aria-label={s.name}
                onClick={() => setAccent(s.hex)}
                className="relative grid size-8 place-items-center rounded-full ring-1 ring-ivory/25 transition-transform duration-300 hover:scale-110"
                style={{ background: s.hex }}
              >
                {s.hex === accent && (
                  <motion.span layoutId="swatch-ring" className="absolute -inset-[4px] rounded-full ring-[1.5px] ring-gold" transition={{ type: 'spring', stiffness: 420, damping: 30 }} />
                )}
                {s.hex === accent && <Check className="size-3.5 text-velvet" strokeWidth={3} />}
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px]">
            <span className="font-display text-sm italic text-ivory">{active.name}</span>
            <span className="font-mono text-ivory/55">{active.hex}</span>
          </div>
        </div>
      </Floating>

      {/* Layer stack — follows the active discipline */}
      <Floating mx={mx} my={my} depth={14} floatClass="float-b" delay={1.05} className="left-[5%] top-[430px] 2xl:left-[8%]">
        <div className="glass w-[200px] scale-95 rounded-2xl p-3.5">
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold/85">
            <Layers className="size-3.5" /> Layers
          </p>
          <ul className="mt-2.5 space-y-1">
            <AnimatePresence mode="popLayout" initial={false}>
              {LAYERS[discipline].map((name, i) => (
                <motion.li
                  key={discipline + name}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.35, delay: i * 0.05, ease: EASE }}
                  className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] ${
                    i === 0 ? 'bg-gold/15 text-ivory ring-1 ring-gold/35' : 'text-ivory/65'
                  }`}
                >
                  <span className="size-2 rounded-[2px]" style={{ background: i === 0 ? accent : 'rgba(255,243,230,0.25)' }} />
                  <span className="truncate">{name}</span>
                  {i === LAYERS[discipline].length - 1 ? (
                    <Lock className="ml-auto size-3 text-ivory/35" />
                  ) : (
                    <Eye className="ml-auto size-3 text-ivory/40" />
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
      </Floating>

      {/* Keyframe curve */}
      <Floating mx={mx} my={my} depth={32} floatClass="float-c" delay={1.0} className="right-[2.5%] top-[170px] 2xl:right-[5%]">
        <div className="glass w-[220px] rounded-2xl p-4">
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold/85">
            <Spline className="size-3.5" /> Keyframe · Ease out
          </p>
          <svg viewBox="0 0 180 90" className="mt-2 h-[86px] w-full" aria-label="Easing curve with a dot travelling along it">
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1="10" x2="170" y1={10 + i * 23.3} y2={10 + i * 23.3} stroke="#FFF3E6" strokeOpacity="0.07" />
            ))}
            <path d="M10 80 C45 10 68 10 170 10" fill="none" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            <line x1="10" y1="80" x2="45" y2="10" stroke="#FFF3E6" strokeOpacity="0.3" strokeDasharray="2 3" />
            <line x1="170" y1="10" x2="68" y2="10" stroke="#FFF3E6" strokeOpacity="0.3" strokeDasharray="2 3" />
            <rect x="6" y="76" width="8" height="8" transform="rotate(45 10 80)" fill="#FFF3E6" />
            <rect x="166" y="6" width="8" height="8" transform="rotate(45 170 10)" fill="#FFF3E6" />
            <circle r="4.5" fill="#FFF3E6" cx={reduce ? 120 : 0} cy={reduce ? 11 : 0} style={{ filter: `drop-shadow(0 0 6px ${accent})` }}>
              {!reduce && <animateMotion dur="2.8s" repeatCount="indefinite" path="M10 80 C45 10 68 10 170 10" />}
            </circle>
          </svg>
          <p className="mt-1 font-mono text-[10px] text-ivory/55">cubic-bezier(.22, 1, .36, 1)</p>
        </div>
      </Floating>

      {/* Real-time collaborator cursor */}
      <Floating mx={mx} my={my} depth={20} floatClass="float-d" delay={1.15} className="right-[6%] top-[440px] 2xl:right-[9%]">
        <div className="relative h-[150px] w-[210px]">
          <div className="cursor-drift-a absolute left-2 top-2">
            <MousePointer2 className="size-5 fill-[#4FA387] text-[#4FA387] drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]" />
            <div className="glass ml-4 mt-0.5 flex items-center gap-2 rounded-full py-1 pl-1 pr-3">
              <span className="grid size-6 place-items-center rounded-full bg-[#4FA387] text-[9px] font-bold text-velvet">LH</span>
              <span className="whitespace-nowrap text-[11px]">
                <span className="font-semibold text-ivory">Layla</span> <span className="text-ivory/55">· editing title</span>
              </span>
            </div>
          </div>
          <div className="glass absolute bottom-0 right-0 flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3">
            <span className="flex -space-x-1.5">
              {['#CDAA7D', '#4FA387', '#C2557A'].map((c) => (
                <span key={c} className="size-5 rounded-full ring-2 ring-velvet" style={{ background: c }} />
              ))}
            </span>
            <span className="flex items-center gap-1.5 text-[11px] text-ivory/80">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4FA387] opacity-70" />
                <span className="relative inline-flex size-1.5 rounded-full bg-[#4FA387]" />
              </span>
              3 live
            </span>
          </div>
        </div>
      </Floating>
    </>
  );
}
