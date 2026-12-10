import { motion } from 'motion/react';
import { ArrowUpRight, Play } from 'lucide-react';
import { LogoMark } from './Atmosphere';
import { inView, rise, stagger } from '../lib/motion';

export function Finale() {
  return (
    <section id="start" className="defer-paint relative px-4 pb-24 pt-20 sm:pb-32">
      <motion.div
        variants={stagger(0.12)}
        initial="hidden"
        whileInView="show"
        viewport={inView}
        className="glass glass-lite glass-deep relative mx-auto max-w-[1180px] overflow-hidden rounded-[40px] px-6 py-20 text-center sm:py-28"
      >
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_30%,rgba(205,170,125,0.16),transparent_70%)]" />
        <motion.div variants={rise} className="relative mx-auto w-fit">
          <span aria-hidden className="absolute inset-0 -z-10 scale-150 rounded-full bg-[radial-gradient(circle,rgba(205,170,125,0.35),transparent_65%)] blur-2xl" />
          <LogoMark className="h-40 w-36 sm:h-48 sm:w-40" />
        </motion.div>
        <motion.h2 variants={rise} className="relative mt-8 font-display text-[clamp(2.8rem,6vw,5.4rem)] font-medium leading-[0.95] tracking-[-0.015em]">
          Your atelier <span className="gold-text italic">awaits.</span>
        </motion.h2>
        <motion.p variants={rise} className="relative mx-auto mt-5 max-w-[480px] text-[15px] leading-relaxed text-ivory/65">
          Open a blank canvas, invite your studio, and let imagination take form — in the browser, on any device.
        </motion.p>
        <motion.div variants={rise} className="relative mt-10 flex flex-wrap items-center justify-center gap-3">
          <a href="#workspace" className="btn-gold shimmer inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold">
            Enter Workspace <ArrowUpRight className="size-4" />
          </a>
          <a href="#studio" className="glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium text-ivory/90 hover:text-ivory">
            <Play className="size-4 fill-gold text-gold" /> Watch the film
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-gold/10 px-4 py-10">
      <div className="mx-auto flex max-w-[1180px] flex-col items-center justify-between gap-6 text-sm text-ivory/50 sm:flex-row">
        <div className="flex items-center gap-3">
          <LogoMark className="h-8 w-7" />
          <span className="font-display text-lg text-ivory/80">Khayalume</span>
          <span lang="ar" dir="rtl" className="font-arabic text-gold/70">
            خَيَالُوم
          </span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-6">
          {['Studio', 'Pricing', 'Careers', 'Privacy', 'Terms'].map((l) => (
            <a key={l} href="#top" className="transition-colors hover:text-gold">
              {l}
            </a>
          ))}
        </nav>
        <p>© 2026 Khayalume</p>
      </div>
    </footer>
  );
}
