import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { Download, MousePointer2, Sparkles, Tag } from 'lucide-react';
import { Status } from './Atmosphere';
import { CATALOG } from '../lib/catalog';
import { EASE, inView, rise, stagger } from '../lib/motion';
import { templateImage } from '../lib/templateImages';

/** Cards rise one after another as the grid comes into view. */
const card = {
  hidden: { opacity: 0, y: 48 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

function Card({ id, className = '', title, live = false, children, art }: { id?: string; className?: string; title: string; live?: boolean; children: ReactNode; art: ReactNode }) {
  return (
    <motion.article id={id} variants={card} className={`glass glass-lite flex scroll-mt-24 flex-col overflow-hidden rounded-[28px] ${className}`}>
      <div className="relative grid h-[210px] place-items-center overflow-hidden border-b border-ink/[0.08] bg-panel" aria-hidden>
        {art}
      </div>
      <div className="flex flex-1 flex-col p-7">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-[1.9rem] leading-none text-ink">{title}</h3>
          <Status live={live} />
        </div>
        <p className="mt-3 text-[15px] leading-[1.6] text-ink/70">{children}</p>
      </div>
    </motion.article>
  );
}

const cursor = (name: string, dark: boolean, pos: string) => (
  <span className={`absolute flex items-start ${pos}`}>
    <MousePointer2 className={`size-4 ${dark ? 'fill-ink text-ink' : 'fill-paper text-ink'}`} />
    <span className={`-ml-0.5 mt-3 rounded-full border border-ink px-2 py-0.5 text-[10px] font-semibold ${dark ? 'bg-ink text-paper' : 'bg-paper text-ink'}`}>{name}</span>
  </span>
);

export function Bento() {
  return (
    <section id="ecosystem" className="relative px-4 py-24 sm:py-32">
      <div className="mx-auto max-w-[1180px]">
        <motion.header variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={inView} className="max-w-[720px]">
          <motion.p variants={rise} className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink/55">
            The ecosystem
          </motion.p>
          <motion.h2 variants={rise} className="mt-3 font-display text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[0.98] tracking-[-0.02em] text-ink">
            What works today, <em>and what is next.</em>
          </motion.h2>
          <motion.p variants={rise} className="mt-5 max-w-[560px] text-[17px] leading-[1.6] text-ink/70">
            One of these four is finished. The other three are planned, and each card says plainly which is which.
          </motion.p>
        </motion.header>

        <motion.div variants={stagger(0.12)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.12 }} className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Card
            id="ai"
            className="lg:col-span-2"
            title="AI Co-Creation"
            art={
              <div className="w-[min(86%,440px)]">
                <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 py-2.5 text-[13px] text-ink/60 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.4)]">
                  <Sparkles className="size-4 text-ink" />A poster for a jazz night, two colours
                  <motion.span className="ml-0.5 h-4 w-px bg-ink" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1.1, repeat: Infinity }} />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="space-y-1.5 rounded-xl border border-ink/10 bg-paper p-2.5">
                      <div className={`h-9 rounded-md ${i === 1 ? 'bg-ink' : 'bg-ink/10'}`} />
                      <div className="h-1.5 w-4/5 rounded-full bg-ink/20" />
                      <div className="h-1.5 w-3/5 rounded-full bg-ink/10" />
                    </div>
                  ))}
                </div>
              </div>
            }
          >
            Describe what you need and get a first draft you can pull apart and edit. This is not switched on yet. Today the search bar at the top finds the closest template instead, and there is no AI anywhere in the editor.
          </Card>

          <Card
            title="Real-Time Collaboration"
            art={
              <div className="relative h-[130px] w-[200px] rounded-xl border border-ink/15 bg-paper">
                <div className="absolute left-5 top-5 h-2 w-24 rounded-full bg-ink/80" />
                <div className="absolute left-5 top-10 h-2 w-16 rounded-full bg-ink/20" />
                <div className="absolute bottom-5 right-5 size-12 rounded-full border border-dashed border-ink/40" />
                {cursor('Amal', true, 'left-[52%] top-[22%]')}
                {cursor('Chen', false, 'left-[14%] top-[58%]')}
              </div>
            }
          >
            Two people in one design, with comments and sign-off. Planned for the Team plan. Today a design lives on the device it was made on.
          </Card>

          <Card
            id="marketplace"
            title="Creator Marketplace"
            art={
              <div className="relative h-[150px] w-[220px]">
                {['insta-quote', 'business-card', 'atelier-poster'].map((id, i) => (
                  <img
                    key={id}
                    src={templateImage(id)}
                    alt=""
                    className="mono-art absolute top-1/2 h-[120px] w-auto -translate-y-1/2 rounded-md border border-ink/10 shadow-[0_14px_30px_-16px_rgba(0,0,0,0.5)]"
                    style={{ left: `${i * 30}%`, rotate: `${(i - 1) * 7}deg`, zIndex: i }}
                  />
                ))}
                <span className="absolute -right-1 top-1 z-10 flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-paper">
                  <Tag className="size-3" /> by a creator
                </span>
              </div>
            }
          >
            A place for designers to share and sell their own templates. Planned. Today there are {CATALOG.length} templates, all made in-house and all free.
          </Card>

          <Card
            className="md:col-span-2"
            title="Universal Export"
            live
            art={
              <div className="flex w-[min(88%,470px)] items-center gap-5">
                <div className="grid size-[104px] shrink-0 place-items-center rounded-xl border border-ink/15 bg-[conic-gradient(#0000_25%,#0001_0_50%,#0000_0_75%,#0001_0)] bg-[length:16px_16px]">
                  <span className="size-12 rounded-full bg-ink" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap gap-1.5">
                    {['PNG', 'JPG', 'WebP', 'PDF', 'SVG'].map((f, i) => (
                      <span key={f} className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold ${i === 0 ? 'border-ink bg-ink text-paper' : 'border-ink/15 bg-paper text-ink/75'}`}>
                        {f}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-[12px] text-ink/65">
                    <span className="h-1 flex-1 rounded-full bg-ink/10">
                      <span className="block h-full w-1/2 rounded-full bg-ink" />
                    </span>
                    <span className="font-mono">2×</span>
                    <Download className="size-4 text-ink" />
                  </div>
                </div>
              </div>
            }
          >
            PNG, JPG, WebP, PDF and SVG, at up to four times the page size, with a transparent background when you want one. Export one page, every page, or only what you have selected. No watermark.
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
