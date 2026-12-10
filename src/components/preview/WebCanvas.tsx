import { useState } from 'react';
import { motion } from 'motion/react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';

type Viewport = 'desktop' | 'tablet' | 'mobile';
const WIDTHS: Record<Viewport, string> = { desktop: '100%', tablet: '64%', mobile: '36%' };
const COLS: Record<Viewport, string> = { desktop: 'grid-cols-3', tablet: 'grid-cols-2', mobile: 'grid-cols-1' };
const SPRING = { type: 'spring', stiffness: 260, damping: 30 } as const;

export function WebCanvas({ accent }: { accent: string }) {
  const [vp, setVp] = useState<Viewport>('desktop');
  const views: { id: Viewport; Icon: typeof Monitor; label: string }[] = [
    { id: 'desktop', Icon: Monitor, label: 'Desktop' },
    { id: 'tablet', Icon: Tablet, label: 'Tablet' },
    { id: 'mobile', Icon: Smartphone, label: 'Mobile' },
  ];

  return (
    <div className="flex h-full flex-col items-center gap-3 p-4 sm:p-5">
      <div role="radiogroup" aria-label="Preview breakpoint" className="flex items-center gap-1 rounded-full bg-velvet/70 p-1 ring-1 ring-gold/20">
        {views.map(({ id, Icon, label }) => (
          <button
            key={id}
            role="radio"
            aria-checked={vp === id}
            aria-label={label}
            onClick={() => setVp(id)}
            className={`relative grid size-7 place-items-center rounded-full transition-colors ${vp === id ? 'text-velvet' : 'text-ivory/60 hover:text-ivory'}`}
          >
            {vp === id && <motion.span layoutId="vp-pill" transition={SPRING} className="absolute inset-0 rounded-full bg-gold" />}
            <Icon className="relative size-3.5" />
          </button>
        ))}
      </div>

      <motion.div
        layout
        transition={SPRING}
        style={{ width: WIDTHS[vp] }}
        className="flex min-h-0 min-w-[170px] flex-1 flex-col overflow-hidden rounded-lg bg-[#FFF3E6] shadow-[0_30px_70px_-24px_rgba(0,0,0,0.85),0_0_0_1px_rgba(205,170,125,0.3)]"
      >
        <div className="flex shrink-0 items-center gap-2 bg-[#efe1d0] px-2.5 py-1.5">
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 rounded-full bg-[#2B0A16]/25" />
            ))}
          </span>
          <span className="mx-auto truncate rounded-full bg-white/70 px-3 py-0.5 text-[9px] text-[#2B0A16]/60">maisonnoor.khayalume.site</span>
        </div>

        <div className="min-h-0 flex-1 overflow-hidden px-[6%] py-3 text-[#2B0A16]">
          <motion.div layout="position" transition={SPRING} className="flex items-center justify-between">
            <span className="font-display text-sm font-semibold italic">Maison Noor</span>
            {vp === 'mobile' ? (
              <span className="flex flex-col gap-[3px]">
                <span className="h-px w-3.5 bg-[#2B0A16]" />
                <span className="h-px w-3.5 bg-[#2B0A16]" />
              </span>
            ) : (
              <span className="flex gap-2">
                {[18, 24, 16].map((w, i) => (
                  <span key={i} className="h-1 rounded-full bg-[#2B0A16]/30" style={{ width: w }} />
                ))}
              </span>
            )}
          </motion.div>

          <motion.div layout="position" transition={SPRING} className={`mt-4 ${vp === 'mobile' ? 'text-center' : ''}`}>
            <p className="text-[7px] uppercase tracking-[0.3em] text-[#2B0A16]/50">Eau de parfum · No. 7</p>
            <p
              className={`mt-1 font-display font-medium leading-[0.95] ${
                vp === 'desktop' ? 'text-[clamp(1.4rem,3vw,2.4rem)]' : vp === 'tablet' ? 'text-2xl' : 'text-xl'
              }`}
            >
              Light, <span className="italic" style={{ color: `color-mix(in oklab, ${accent} 70%, #2B0A16)` }}>bottled.</span>
            </p>
            <span
              className="mt-2.5 inline-block rounded-full px-3 py-1 text-[8px] font-semibold text-[#FFF3E6]"
              style={{ background: `color-mix(in oklab, ${accent} 55%, #2B0A16)` }}
            >
              Discover the collection
            </span>
          </motion.div>

          <div className={`mt-4 grid gap-2 ${COLS[vp]}`}>
            {[0, 1, 2].map((i) => (
              <motion.div key={i} layout transition={SPRING} className="overflow-hidden rounded-md bg-white/70 ring-1 ring-[#2B0A16]/10">
                <div
                  className="h-12"
                  style={{
                    background: `linear-gradient(${140 + i * 30}deg, color-mix(in oklab, ${accent} ${60 - i * 12}%, #641C34), #2B0A16)`,
                  }}
                />
                <div className="space-y-1 p-1.5">
                  <span className="block h-1 w-3/4 rounded-full bg-[#2B0A16]/40" />
                  <span className="block h-1 w-1/2 rounded-full bg-[#2B0A16]/20" />
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            layout="position"
            transition={SPRING}
            className={`mt-5 grid gap-3 ${vp === 'mobile' ? 'grid-cols-1' : 'grid-cols-[0.8fr_1.2fr]'}`}
          >
            <div>
              <p className="text-[7px] uppercase tracking-[0.3em] text-[#2B0A16]/50">Chapter II</p>
              <p className="font-display text-base italic leading-tight">Atelier notes</p>
            </div>
            <div className="space-y-1.5 pt-1">
              {[100, 94, 97, 58].map((w, i) => (
                <span key={i} className="block h-1 rounded-full bg-[#2B0A16]/20" style={{ width: `${w}%` }} />
              ))}
            </div>
          </motion.div>

          <motion.div
            layout="position"
            transition={SPRING}
            className="mt-5 flex items-center justify-between border-t border-[#2B0A16]/10 pt-2 text-[7px] uppercase tracking-[0.2em] text-[#2B0A16]/45"
          >
            <span>© Maison Noor</span>
            <span>Paris · Doha</span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
