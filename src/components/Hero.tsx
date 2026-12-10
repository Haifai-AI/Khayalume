import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { CATALOG } from '../lib/catalog';
import { EASE } from '../lib/motion';
import { templateImage, templateLink } from '../lib/templateImages';

/**
 * The sheets lying on the light table. Positions are percentages of the table,
 * measured to each sheet's centre, so the arrangement holds at any width.
 */
const SHEETS: { id: string; x: number; y: number; w: number; turn: number }[] = [
  { id: 'gig-poster', x: 17, y: 44, w: 27, turn: -8 },
  { id: 'deck-chart', x: 66, y: 22, w: 46, turn: 4 },
  { id: 'open-studio', x: 43, y: 60, w: 28, turn: 3 },
  { id: 'eid-card', x: 86, y: 63, w: 23, turn: 9 },
  { id: 'jar-label', x: 64, y: 77, w: 24, turn: -6 },
  { id: 'ticket', x: 26, y: 88, w: 40, turn: -3 },
];

export function Hero() {
  const reduce = useReducedMotion();
  return (
    <section id="studio" className="relative px-4 pb-16 pt-28 sm:pt-36 lg:pb-24">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
        <div>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }} className="flex items-center gap-3 text-[13px] text-ivory/70">
            <span lang="ar" dir="rtl" className="font-arabic text-2xl leading-none text-gold">
              خَيَالُوم
            </span>
            <span className="h-px w-8 bg-gold/50" aria-hidden />
            A design editor that lives in a browser tab
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.18 }}
            className="mt-6 font-display text-[clamp(2.9rem,9vw,4.6rem)] lg:text-[clamp(3.2rem,5.3vw,4.8rem)] font-medium leading-[0.96] tracking-[-0.02em] text-ivory"
          >
            Imagination,
            <br />
            <span className="whitespace-nowrap">with the <span className="gold-text italic">lights on.</span></span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 }} className="mt-7 max-w-[520px] text-[17px] leading-[1.65] text-ivory/75">
            <em className="font-display text-[1.15em] not-italic text-ivory">Khayal</em> is Arabic for imagination. <em className="font-display text-[1.15em] not-italic text-ivory">Lume</em> is light. Put them together and you get a place to make
            posters, slides, cards, labels and page mock-ups, with a few drawing tools the usual template editors never got round to.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.4 }} className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#workspace" className="btn-gold shimmer inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold">
              Open the editor <ArrowRight className="size-4" strokeWidth={2.2} />
            </a>
            <a href="#templates" className="inline-flex items-center gap-2 rounded-full border border-gold/30 px-6 py-3.5 text-[15px] font-medium text-ivory/90 transition-colors hover:border-gold/70 hover:bg-ivory/[0.05]">
              Look at the templates
            </a>
          </motion.div>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.6 }} className="mt-6 text-[13px] leading-relaxed text-ivory/50">
            No sign-up and nothing to install. Your work is saved on your own device. Built around the iPad, fine on a laptop.
          </motion.p>
        </div>

        {/* The light table */}
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease: EASE, delay: 0.25 }} className="relative mx-auto w-full max-w-[680px]">
          <div className="light-table relative aspect-[10/9] w-full rounded-[32px]">
            {SHEETS.map((s, i) => {
              const t = CATALOG.find((c) => c.id === s.id);
              if (!t) return null;
              return (
                <motion.a
                  key={s.id}
                  href={templateLink(s.id)}
                  aria-label={`Open the ${t.name.toLowerCase()} template in the editor`}
                  initial={reduce ? false : { opacity: 0, y: 40, rotate: s.turn * 2.2 }}
                  animate={{ opacity: 1, y: 0, rotate: s.turn }}
                  whileHover={{ rotate: 0, scale: 1.06, zIndex: 20 }}
                  whileFocus={{ rotate: 0, scale: 1.06, zIndex: 20 }}
                  transition={{ duration: 0.8, ease: EASE, delay: reduce ? 0 : 0.35 + i * 0.09 }}
                  className="sheet absolute block"
                  style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, zIndex: i + 1, translateX: '-50%', translateY: '-50%' }}
                >
                  <img src={templateImage(s.id)} alt={`${t.name} template`} width={560} height={Math.round((560 * t.h) / t.w)} className="block h-auto w-full" draggable={false} />
                </motion.a>
              );
            })}
          </div>
          <p className="mt-4 text-center text-[13px] text-ivory/50">Six of the thirty templates. Pick one up and it opens in the editor.</p>
        </motion.div>
      </div>
    </section>
  );
}
