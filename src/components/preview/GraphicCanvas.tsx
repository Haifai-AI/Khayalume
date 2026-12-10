import { motion } from 'motion/react';
import { LogoMark } from '../Atmosphere';
import { EASE } from '../../lib/motion';

export function GraphicCanvas({ accent }: { accent: string }) {
  return (
    <div className="flex h-full items-center justify-center p-5 sm:p-7">
      <div className="relative h-full max-h-full">
        {/* Artboard */}
        <div
          className="relative aspect-[4/5] h-full overflow-hidden rounded-[4px] shadow-[0_30px_70px_-20px_rgba(0,0,0,0.8),0_0_0_1px_rgba(205,170,125,0.18)]"
          style={{
            background: `radial-gradient(90% 70% at 50% 38%, color-mix(in oklab, ${accent} 30%, #4a1226) 0%, #2B0A16 58%, #14040A 100%)`,
          }}
        >
          <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <radialGradient id="sun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="200" cy="205" r="120" fill="url(#sun)" />
            {[0, 1].map((i) => (
              <motion.path
                key={i}
                d={`M${78 + i * 16} 392 V210 A${122 - i * 16} ${122 - i * 16} 0 0 1 ${322 - i * 16} 210 V392`}
                fill="none"
                stroke={accent}
                strokeOpacity={i ? 0.45 : 0.85}
                strokeWidth={i ? 0.8 : 1.4}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: EASE, delay: 0.15 + i * 0.2 }}
              />
            ))}
            {Array.from({ length: 13 }).map((_, i) => {
              const a = Math.PI + (i * Math.PI) / 12;
              return (
                <line
                  key={i}
                  x1={200 + Math.cos(a) * 126}
                  y1={210 + Math.sin(a) * 126}
                  x2={200 + Math.cos(a) * 140}
                  y2={210 + Math.sin(a) * 140}
                  stroke={accent}
                  strokeOpacity="0.55"
                  strokeWidth="0.8"
                />
              );
            })}
            <line x1="60" y1="392" x2="340" y2="392" stroke={accent} strokeOpacity="0.5" strokeWidth="0.8" />
          </svg>

          {/* Calligraphy with selection frame */}
          <div className="absolute left-1/2 top-[19%] h-[44%] w-[46%] -translate-x-1/2">
            <LogoMark className="h-full w-full" label="Khayalume calligraphy" />
            <motion.div
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9, duration: 0.6, ease: EASE }}
              className="absolute -inset-2 border border-gold/90"
            >
              {['-left-[3px] -top-[3px]', '-right-[3px] -top-[3px]', '-left-[3px] -bottom-[3px]', '-right-[3px] -bottom-[3px]'].map(
                (p) => (
                  <span key={p} className={`absolute size-[6px] border border-gold bg-ivory ${p}`} />
                ),
              )}
              <span className="absolute -top-6 left-0 whitespace-nowrap rounded-sm bg-gold px-1.5 py-0.5 text-[9px] font-semibold text-velvet">
                Calligraphy · 312 × 380
              </span>
            </motion.div>
          </div>

          <div className="absolute inset-x-0 bottom-[6.5%] text-center">
            <p className="font-display text-[clamp(1.1rem,2.6vw,2rem)] italic leading-none text-ivory">Al-Khayāl</p>
            <p className="mt-1.5 text-[clamp(6px,0.75vw,9px)] uppercase tracking-[0.38em]" style={{ color: accent }}>
              An exhibition of light &amp; form
            </p>
          </div>
        </div>

        {/* Center guides */}
        <span aria-hidden className="pointer-events-none absolute inset-y-[-14px] left-1/2 w-px bg-[#E07AA0]/25" />
      </div>
    </div>
  );
}
