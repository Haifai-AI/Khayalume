import { motion } from 'motion/react';
import { ArrowRight, Plus } from 'lucide-react';
import { LogoMark } from './Atmosphere';
import { inView, rise, stagger } from '../lib/motion';

const QUESTIONS: [string, string][] = [
  [
    'Where are my designs kept?',
    'In this browser, on this device. Nothing is uploaded and there is no account. The catch is that clearing your browser’s site data removes them, and they do not follow you to another device. For anything that matters, use File, then Download project file, and keep the copy somewhere safe.',
  ],
  ['Does it work on an iPad?', 'Yes. The iPad is what the editor was laid out for: big touch targets, pinch to zoom, two fingers to move around the page. A laptop is just as good. A phone works, but the screen is small for real layout work.'],
  ['Is there any AI in it?', 'No. The patterns are geometry worked out from the slider values, not generated pictures, and the templates were laid out by hand. If AI tools are added later they will be something you choose to switch on.'],
  [
    'What can it not do yet?',
    'Video and animation. A stock photo library: you bring your own pictures. Accounts, online storage and two people editing at once. Removing the background from a photo. And SVG export is basic: blend modes and curved text do not always survive it, so use PNG or PDF when the look has to be exact.',
  ],
  ['Can I use what I make for paid work?', 'Yes. What you make is yours. The typefaces come from Google Fonts and the icons from Lucide, both under open licences that allow commercial use.'],
  ['What does the name mean?', 'Khayal (خيال) is the Arabic word for imagination, and also for a shadow or a reflection. Lume is light. The name is the two run together.'],
];

export function Questions() {
  return (
    <section id="questions" className="defer-paint relative px-4 py-20 sm:py-28">
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-16">
        <motion.header variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={inView}>
          <motion.h2 variants={rise} className="text-balance font-display text-[clamp(2.4rem,5vw,4rem)] font-medium leading-[1] tracking-[-0.015em] text-ivory">
            Fair <span className="gold-text italic">questions.</span>
          </motion.h2>
          <motion.p variants={rise} className="mt-5 max-w-[360px] text-[16px] leading-[1.65] text-ivory/65">
            Straight answers, including the ones about what is missing.
          </motion.p>
        </motion.header>
        <div className="border-t border-gold/15">
          {QUESTIONS.map(([q, a], i) => (
            <details key={q} className="faq group border-b border-gold/15" open={i === 0}>
              <summary className="flex items-center justify-between gap-4 py-5 text-[18px] font-medium text-ivory transition-colors hover:text-gold-light">
                {q}
                <Plus className="faq-plus size-5 shrink-0 text-gold transition-transform duration-300" aria-hidden />
              </summary>
              <p className="max-w-[620px] pb-6 text-[16px] leading-[1.7] text-ivory/70">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Finale() {
  return (
    <section className="defer-paint relative px-4 pb-24 pt-10 sm:pb-32">
      <motion.div variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={inView} className="glass glass-lite glass-deep relative mx-auto max-w-[1180px] overflow-hidden rounded-[36px] px-6 py-16 text-center sm:py-24">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_35%,rgba(205,170,125,0.16),transparent_70%)]" />
        <motion.div variants={rise} className="relative mx-auto w-fit">
          <LogoMark className="h-28 w-24 sm:h-36 sm:w-32" label="" />
        </motion.div>
        <motion.h2 variants={rise} className="relative mt-6 font-display text-[clamp(2.6rem,6vw,4.8rem)] font-medium leading-[0.98] tracking-[-0.015em] text-ivory">
          The page is <span className="gold-text italic">empty.</span>
          <br />
          That is the good part.
        </motion.h2>
        <motion.div variants={rise} className="relative mt-9 flex flex-wrap items-center justify-center gap-3">
          <a href="#workspace" className="btn-gold shimmer inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold">
            Open the editor <ArrowRight className="size-4" />
          </a>
          <a href="#templates" className="inline-flex items-center gap-2 rounded-full border border-gold/30 px-6 py-3.5 text-[15px] font-medium text-ivory/90 transition-colors hover:border-gold/70 hover:bg-ivory/[0.05]">
            Or start from a template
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
        <a href="#top" className="flex items-center gap-3">
          <LogoMark className="h-8 w-7" label="" />
          <span className="font-display text-lg text-ivory/80">Khayalume</span>
          <span lang="ar" dir="rtl" className="font-arabic text-gold/70">
            خَيَالُوم
          </span>
        </a>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
          {[
            ['Tools', '#tools'],
            ['Templates', '#templates'],
            ['Pricing', '#pricing'],
            ['Questions', '#questions'],
            ['The editor', '#workspace'],
          ].map(([label, href]) => (
            <a key={href} href={href} className="transition-colors hover:text-gold">
              {label}
            </a>
          ))}
        </nav>
        <p>© 2026 Khayalume</p>
      </div>
    </footer>
  );
}
