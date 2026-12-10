import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Download, FileText, Film, Image, MessageCircle, MousePointer2, Presentation, Sparkles, Star, Store, Users } from 'lucide-react';
import { Corners, Eyebrow, LogoMark } from './Atmosphere';
import { EASE, inView, rise, stagger } from '../lib/motion';

function Card({ className = '', id, children }: { className?: string; id?: string; children: ReactNode }) {
  return (
    <motion.article
      id={id}
      variants={rise}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className={`glass glass-lite relative flex flex-col overflow-hidden rounded-[28px] p-7 sm:p-8 ${className}`}
    >
      <Corners />
      {children}
    </motion.article>
  );
}

function Tag({ Icon, children }: { Icon: typeof Sparkles; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 self-start rounded-full border border-gold/30 bg-velvet/50 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-gold">
      <Icon className="size-3.5" strokeWidth={1.8} />
      {children}
    </span>
  );
}

function Title({ children }: { children: ReactNode }) {
  return <h3 className="mt-5 font-display text-[clamp(1.7rem,2.6vw,2.4rem)] font-medium leading-[1.02] text-ivory">{children}</h3>;
}

const VARIATIONS = [
  { n: 'I', bg: 'linear-gradient(160deg,#5c1a30,#1a060d)', art: 'arch' },
  { n: 'II', bg: 'linear-gradient(200deg,#2f5f52,#12070b)', art: 'circle' },
  { n: 'III', bg: 'linear-gradient(140deg,#3d2a54,#1a060d)', art: 'lines' },
] as const;

function Variation({ v, selected }: { v: (typeof VARIATIONS)[number]; selected?: boolean }) {
  return (
    <div
      className={`relative aspect-[3/4] overflow-hidden rounded-xl ring-1 ${selected ? 'ring-2 ring-gold shadow-[0_0_40px_-8px_rgba(205,170,125,0.7)]' : 'ring-gold/20'}`}
      style={{ background: v.bg }}
    >
      <svg viewBox="0 0 120 160" className="absolute inset-0 h-full w-full" aria-hidden>
        {v.art === 'arch' && <path d="M30 140 V70 A30 30 0 0 1 90 70 V140" fill="none" stroke="#CDAA7D" strokeWidth="1.2" />}
        {v.art === 'circle' && (
          <>
            <circle cx="60" cy="68" r="30" fill="none" stroke="#CDAA7D" strokeWidth="1.2" />
            <circle cx="60" cy="68" r="18" fill="#CDAA7D" fillOpacity="0.25" />
          </>
        )}
        {v.art === 'lines' &&
          Array.from({ length: 7 }).map((_, i) => <line key={i} x1={24 + i * 12} x2={24 + i * 12} y1={40 + i * 6} y2="130" stroke="#CDAA7D" strokeOpacity={0.3 + i * 0.1} />)}
        <rect x="38" y="138" width="44" height="3" rx="1.5" fill="#FFF3E6" fillOpacity="0.7" />
        <rect x="46" y="146" width="28" height="2" rx="1" fill="#FFF3E6" fillOpacity="0.35" />
      </svg>
      {v.art === 'arch' && <LogoMark className="absolute left-1/2 top-[30%] h-[32%] w-[36%] -translate-x-1/2" label="" />}
      <span className="absolute left-2 top-2 font-display text-sm italic text-ivory/80">{v.n}</span>
    </div>
  );
}

const EXPORTS = [
  { file: 'Exhibition-Poster.pdf', meta: 'Print · CMYK · 300 dpi', Icon: FileText, pct: 100 },
  { file: 'Brand-Film.mp4', meta: '4K · 60 fps · ProRes', Icon: Film, pct: 82 },
  { file: 'Investor-Deck.pptx', meta: '24 slides · speaker notes', Icon: Presentation, pct: 64 },
  { file: 'Figure-2.svg', meta: 'Vector · journal-ready', Icon: Image, pct: 100 },
];

const FORMATS = ['PDF', 'PNG', 'SVG', 'MP4', 'GIF', 'Lottie', 'PPTX', 'HTML', 'DOCX'];

const TEMPLATES = [
  { name: 'Andalusian Wedding Suite', by: 'Studio Zellige', price: '$24', grad: 'linear-gradient(135deg,#8a3352,#2b0a16)' },
  { name: 'Cinematic Title Pack', by: 'Noor Motion', price: '$38', grad: 'linear-gradient(135deg,#3c6d8c,#12070b)' },
  { name: 'Cell Biology Atlas', by: 'Lab & Line', price: 'Free', grad: 'linear-gradient(135deg,#4FA387,#16080c)' },
];

export function Bento() {
  return (
    <section id="ai-engine" className="defer-paint relative px-4 py-28 sm:py-36">
      <div className="mx-auto max-w-[1180px]">
        <motion.div variants={stagger(0.12)} initial="hidden" whileInView="show" viewport={inView} className="max-w-[880px]">
          <motion.div variants={rise}>
            <Eyebrow numeral="III">The Ecosystem</Eyebrow>
          </motion.div>
          <motion.h2 variants={rise} className="mt-6 font-display text-[clamp(2.6rem,5vw,4.4rem)] font-medium leading-[0.95] tracking-[-0.015em]">
            An atelier that <span className="gold-text italic">thinks</span> with you.
          </motion.h2>
        </motion.div>

        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.12 }}
          className="mt-14 grid gap-5 lg:grid-cols-12"
        >
          {/* AI Co-Creation */}
          <Card className="lg:col-span-7 lg:row-span-2">
            <Tag Icon={Sparkles}>AI Co-Creation</Tag>
            <Title>
              Sketch a thought.
              <br />
              <span className="italic text-gold">Receive a masterpiece.</span>
            </Title>
            <p className="mt-3 max-w-[460px] text-sm leading-relaxed text-ivory/60">
              Describe it in words, a scribble or a reference. The engine drafts editable compositions — real layers, not
              flat images — and learns your palette with every refinement.
            </p>
            <div className="mt-7 flex items-center gap-3 rounded-2xl border border-gold/20 bg-velvet/50 px-4 py-3 text-sm">
              <Sparkles className="size-4 shrink-0 text-gold" />
              <span className="truncate italic text-ivory/80">“A tri-fold for a Kyoto tea house — ink, gold and quiet space”</span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 sm:gap-4">
              {VARIATIONS.map((v, i) => (
                <motion.div
                  key={v.n}
                  initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
                  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.3 + i * 0.15 }}
                >
                  <Variation v={v} selected={i === 0} />
                </motion.div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-gold/15 bg-velvet/40 p-4">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-gold/85">
                Style memory
                <span className="normal-case tracking-normal text-ivory/45">applied to every draft</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-ivory/45">Palette</p>
                  <div className="mt-1.5 flex gap-1">
                    {['#641C34', '#CDAA7D', '#FFF3E6', '#4FA387', '#2B0A16'].map((c) => (
                      <span key={c} className="size-4 rounded-full ring-1 ring-ivory/20" style={{ background: c }} />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-ivory/45">Type</p>
                  <p className="mt-1 font-display text-base italic text-ivory">Cormorant</p>
                </div>
                <div>
                  <p className="text-ivory/45">Grid</p>
                  <p className="mt-1 font-mono text-ivory/85">12 col · 8pt</p>
                </div>
              </div>
            </div>
            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              {['Warmer light', 'More negative space', 'Add a seal', 'Try in Arabic'].map((c) => (
                <span key={c} className="rounded-full border border-gold/20 px-3 py-1 text-xs text-ivory/65">
                  {c}
                </span>
              ))}
            </div>
          </Card>

          {/* Real-time collaboration */}
          <Card className="lg:col-span-5">
            <Tag Icon={Users}>Real-Time Collaboration</Tag>
            <Title>Many hands, one canvas.</Title>
            <div className="canvas-dots relative mt-6 h-[150px] overflow-hidden rounded-2xl border border-gold/15 bg-abyss/40">
              <div className="absolute left-[14%] top-[22%] h-[56%] w-[44%] rounded-lg border border-[#4FA387]/70 bg-[#4FA387]/10" />
              <div className="absolute right-[12%] top-[30%] h-[40%] w-[26%] rounded-full border border-[#C2557A]/70 bg-[#C2557A]/10" />
              <div className="cursor-drift-a absolute left-[30%] top-[18%]">
                <MousePointer2 className="size-4 fill-[#4FA387] text-[#4FA387]" />
                <span className="ml-3 rounded-full bg-[#4FA387] px-2 py-0.5 text-[10px] font-semibold text-velvet">Layla</span>
              </div>
              <div className="cursor-drift-b absolute right-[18%] top-[52%]">
                <MousePointer2 className="size-4 fill-[#C2557A] text-[#C2557A]" />
                <span className="ml-3 rounded-full bg-[#C2557A] px-2 py-0.5 text-[10px] font-semibold text-ivory">Yusuf</span>
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-xl bg-velvet/90 px-3 py-2 text-[11px] text-ivory/85 ring-1 ring-gold/25">
                <MessageCircle className="size-3.5 text-gold" /> Could we try the emerald here?
              </div>
            </div>
            <p className="mt-5 text-sm text-ivory/60">Live cursors, comments, version history and roles — on every discipline.</p>
          </Card>

          {/* Marketplace */}
          <Card className="lg:col-span-5" id="marketplace">
            <Tag Icon={Store}>Creator Marketplace</Tag>
            <Title>Sold by the artists who made it.</Title>
            <ul className="mt-6 space-y-2.5">
              {TEMPLATES.map((t) => (
                <li key={t.name} className="group/item flex items-center gap-3 rounded-2xl border border-gold/10 bg-velvet/40 p-2.5 pr-4 transition-colors duration-300 hover:border-gold/40">
                  <span className="size-11 shrink-0 rounded-xl ring-1 ring-gold/20" style={{ background: t.grad }} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-ivory">{t.name}</span>
                    <span className="flex items-center gap-1 text-[11px] text-ivory/45">
                      by {t.by} <Star className="ml-1 size-3 fill-gold text-gold" />
                    </span>
                  </span>
                  <span className="font-display text-xl text-gold">{t.price}</span>
                </li>
              ))}
            </ul>
          </Card>

          {/* Multi-format export */}
          <Card className="lg:col-span-8">
            <Tag Icon={Download}>Multi-Format Export</Tag>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
              <Title>From one source, every format.</Title>
              <div className="flex flex-wrap gap-1.5">
                {FORMATS.map((f) => (
                  <span key={f} className="rounded-md border border-gold/25 px-2 py-0.5 font-mono text-[10px] text-ivory/70">
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {EXPORTS.map(({ file, meta, Icon, pct }, i) => (
                <li key={file} className="rounded-2xl border border-gold/10 bg-velvet/40 p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 place-items-center rounded-lg bg-gold/10 text-gold ring-1 ring-gold/25">
                      <Icon className="size-4" strokeWidth={1.7} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-ivory">{file}</span>
                      <span className="block text-[11px] text-ivory/45">{meta}</span>
                    </span>
                    <span className="font-mono text-[11px] text-gold">{pct === 100 ? 'Ready' : `${pct}%`}</span>
                  </div>
                  <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-gold/10">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-light"
                      initial={{ width: '0%' }}
                      whileInView={{ width: `${pct}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.6, ease: EASE, delay: 0.3 + i * 0.12 }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Manifesto */}
          <Card className="justify-between lg:col-span-4">
            <LogoMark className="pointer-events-none absolute -right-10 -top-6 h-64 w-56 opacity-[0.12]" label="" />
            <p className="relative font-display text-[1.7rem] italic leading-snug text-ivory/90">
              “Every masterpiece begins as a <span className="text-gold">khayāl</span> — an image passing through the mind.
              We built a place for it to stay.”
            </p>
            <a href="#start" className="relative mt-8 inline-flex items-center gap-2 text-sm font-medium text-gold hover:text-gold-light">
              Read the manifesto <ArrowUpRight className="size-4" />
            </a>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
