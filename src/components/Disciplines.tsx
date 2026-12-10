import { motion } from 'motion/react';
import { ArrowUpRight, Atom, Clapperboard, Globe, PenTool, Presentation, Sparkles, Waypoints, type LucideIcon } from 'lucide-react';
import { Corners, Eyebrow, LogoMark } from './Atmosphere';
import { inView, rise, stagger } from '../lib/motion';

const ITEMS: { n: string; title: string; body: string; Icon: LucideIcon }[] = [
  { n: 'I', title: 'Graphic Design', body: 'Vector, type and image on an infinite artboard, with print-grade colour.', Icon: PenTool },
  { n: 'II', title: 'Presentations', body: 'Decks that move like film — speaker notes, live data and stage mode.', Icon: Presentation },
  { n: 'III', title: 'Video & Animation', body: 'Keyframes, motion paths and a timeline that understands easing.', Icon: Clapperboard },
  { n: 'IV', title: 'Web Design', body: 'Responsive pages and documents, published straight to your domain.', Icon: Globe },
  { n: 'V', title: 'Whiteboards', body: 'Boundless boards for workshops, mood-boards and mapping ideas.', Icon: Waypoints },
  { n: 'VI', title: 'Scientific Illustration', body: 'Molecules, cells and equations drawn with journal-ready precision.', Icon: Atom },
  { n: 'VII', title: 'AI Creation', body: 'A co-creator that drafts, refines and re-imagines in your own style.', Icon: Sparkles },
];

export function Disciplines() {
  return (
    <section id="disciplines" className="defer-paint relative px-4 py-28 sm:py-36">
      <div className="mx-auto grid max-w-[1180px] gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <motion.div variants={stagger(0.12)} initial="hidden" whileInView="show" viewport={inView} className="lg:sticky lg:top-32 lg:self-start">
          <motion.div variants={rise}>
            <Eyebrow numeral="II">The Disciplines</Eyebrow>
          </motion.div>
          <motion.h2 variants={rise} className="mt-6 font-display text-[clamp(2.6rem,5vw,4.4rem)] font-medium leading-[0.95] tracking-[-0.015em]">
            Seven disciplines.
            <br />
            <span className="gold-text italic">One atelier.</span>
          </motion.h2>
          <motion.p variants={rise} className="mt-6 max-w-[440px] text-[15px] leading-relaxed text-ivory/65">
            Stop exporting between six apps. In Khayalume every canvas shares the same layers, palette, assets and
            collaborators, so a poster becomes a film becomes a website without losing a single brushstroke.
          </motion.p>
          <motion.div variants={rise} className="glass glass-lite mt-10 hidden overflow-hidden rounded-3xl p-8 lg:block">
            <Corners />
            <div className="flex items-center gap-6">
              <LogoMark className="h-28 w-24" />
              <div>
                <p lang="ar" dir="rtl" className="font-arabic text-3xl text-gold">
                  خَيَال
                </p>
                <p className="mt-1 font-display text-lg italic text-ivory/80">
                  khayāl — <span className="text-ivory/55">imagination; the image held in the mind.</span>
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <motion.ol variants={stagger(0.08)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }} className="border-t border-gold/15">
          {ITEMS.map(({ n, title, body, Icon }) => (
            <motion.li key={n} variants={rise} className="group relative border-b border-gold/15">
              <a href="#workspace" className="grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-7 sm:grid-cols-[4rem_auto_1fr_auto] sm:gap-6 sm:py-8">
                <span className="font-display text-2xl italic text-gold/70 transition-colors duration-500 group-hover:text-gold">{n}</span>
                <span className="hidden size-11 place-items-center rounded-full border border-gold/25 bg-velvet/40 text-gold/80 transition-all duration-500 group-hover:border-gold/70 group-hover:text-gold group-hover:shadow-[0_0_30px_-4px_rgba(205,170,125,0.6)] sm:grid">
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <span>
                  <span className="block font-display text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight text-ivory transition-transform duration-700 ease-[var(--ease-atelier)] group-hover:translate-x-1.5">
                    {title}
                  </span>
                  <span className="mt-1 block text-sm text-ivory/55">{body}</span>
                </span>
                <ArrowUpRight className="size-5 text-gold/50 transition-all duration-500 ease-[var(--ease-atelier)] group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold" />
              </a>
              <span className="pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-gradient-to-r from-gold via-gold-light to-transparent transition-transform duration-700 ease-[var(--ease-atelier)] group-hover:scale-x-100" />
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
