import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check } from 'lucide-react';
import { inView, rise, stagger } from '../lib/motion';

interface Plan {
  name: string;
  /** Per month, in US dollars. */
  monthly: number;
  yearly: number;
  unit: string;
  line: string;
  items: string[];
  open: boolean;
}

/**
 * Only the free plan exists. The other two are what we intend to build, with the prices we
 * expect to ask. Change the numbers here when they are settled.
 */
const PLANS: Plan[] = [
  {
    name: 'Free',
    monthly: 0,
    yearly: 0,
    unit: 'nothing to pay',
    line: 'The whole editor as it stands today.',
    items: ['Every tool, shape, typeface and template', 'As many designs and pages as you like', 'PNG, JPG, WebP, PDF and SVG, with no watermark', 'Saved on your own device'],
    open: true,
  },
  {
    name: 'Studio',
    monthly: 9,
    yearly: 7,
    unit: 'a month',
    line: 'For people who design most days.',
    items: ['Everything in Free', 'Designs kept online and synced between your devices', 'Brand kits: your colours, typefaces and logos in every file', 'Your own font files', 'Version history, so last Tuesday is never lost', 'Print PDFs with bleed and crop marks'],
    open: false,
  },
  {
    name: 'Team',
    monthly: 16,
    yearly: 13,
    unit: 'a person, a month',
    line: 'For a studio or a department.',
    items: ['Everything in Studio', 'Shared folders and a shared brand kit', 'Two people in one design at once', 'Comments and sign-off', 'Who can edit and who can only look'],
    open: false,
  },
];

export function Pricing() {
  const [yearly, setYearly] = useState(true);
  return (
    <section id="pricing" className="defer-paint relative px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-[1180px]">
        <motion.header variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={inView} className="max-w-[700px]">
          <motion.h2 variants={rise} className="text-balance font-display text-[clamp(2.4rem,5vw,4rem)] font-medium leading-[1] tracking-[-0.015em] text-ivory">
            Free today. <span className="gold-text italic">Here is the plan</span> for later.
          </motion.h2>
          <motion.p variants={rise} className="mt-5 text-[17px] leading-[1.65] text-ivory/70">
            Nothing is for sale yet and there is no card form anywhere on this site. Studio and Team are what we mean to build next, with the prices we expect to ask. Both the list and the numbers may change before they open.
          </motion.p>
        </motion.header>

        <div className="mt-8 inline-flex rounded-full border border-gold/25 p-1" role="group" aria-label="How you would pay">
          {[
            { id: true, label: 'Paid yearly' },
            { id: false, label: 'Paid monthly' },
          ].map((o) => (
            <button key={o.label} type="button" aria-pressed={yearly === o.id} onClick={() => setYearly(o.id)} className={`rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${yearly === o.id ? 'bg-gold/25 text-gold-light' : 'text-ivory/65 hover:text-ivory'}`}>
              {o.label}
            </button>
          ))}
        </div>

        <motion.div variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} className="mt-8 grid gap-5 lg:grid-cols-3">
          {PLANS.map((p) => {
            const price = yearly ? p.yearly : p.monthly;
            return (
              <motion.article key={p.name} variants={rise} className={`glass glass-lite flex flex-col rounded-[28px] p-7 ${p.open ? 'glass-deep ring-1 ring-gold/50' : ''}`}>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[1.9rem] font-medium leading-none text-ivory">{p.name}</h3>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${p.open ? 'bg-gold text-velvet' : 'border border-gold/35 text-gold-light'}`}>{p.open ? 'Open now' : 'Planned'}</span>
                </div>
                <p className="mt-2 text-[14px] text-ivory/60">{p.line}</p>
                <p className="mt-6 flex items-baseline gap-2">
                  <span className="font-display text-[3.4rem] font-medium lining-nums leading-none text-ivory">${price}</span>
                  <span className="text-[14px] text-ivory/55">{p.unit}</span>
                </p>
                <p className="mt-1 h-5 text-[12px] text-ivory/45">{p.open ? '' : yearly ? `$${price * 12} a year${p.name === 'Team' ? ', each' : ''}` : 'Cancel in any month'}</p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {p.items.map((item) => (
                    <li key={item} className="flex gap-2.5 text-[14.5px] leading-snug text-ivory/80">
                      <Check className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={2.4} />
                      {item}
                    </li>
                  ))}
                </ul>
                {p.open ? (
                  <a href="#workspace" className="btn-gold mt-7 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[14px] font-semibold">
                    Open the editor <ArrowRight className="size-4" />
                  </a>
                ) : (
                  <p className="mt-7 rounded-full border border-dashed border-gold/30 px-6 py-3 text-center text-[14px] text-ivory/55">Not open yet</p>
                )}
              </motion.article>
            );
          })}
        </motion.div>
        <p className="mt-6 max-w-[700px] text-[14px] leading-relaxed text-ivory/50">
          The intention is that what is free today stays free when the paid plans arrive. Prices are in US dollars and are estimates, not offers.
        </p>
      </div>
    </section>
  );
}
