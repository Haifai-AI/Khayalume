import { useState } from 'react';
import { motion } from 'motion/react';
import { CATALOG, TEMPLATE_KINDS } from '../lib/catalog';
import { inView, rise, stagger } from '../lib/motion';
import { templateImage, templateLink } from '../lib/templateImages';

export function Gallery() {
  const [kind, setKind] = useState('All');
  const list = CATALOG.filter((t) => kind === 'All' || t.kind === kind);
  return (
    <section id="templates" className="defer-paint relative px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-[1180px]">
        <motion.header variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={inView} className="max-w-[680px]">
          <motion.h2 variants={rise} className="text-balance font-display text-[clamp(2.4rem,5vw,4rem)] font-medium leading-[1] tracking-[-0.015em] text-ivory">
            <span className="lining-nums">{CATALOG.length}</span> places <span className="gold-text italic">to start.</span>
          </motion.h2>
          <motion.p variants={rise} className="mt-5 text-[17px] leading-[1.65] text-ivory/70">
            Each one is made from the editor’s own shapes and type, so every piece can be moved, recoloured or thrown away. The words are placeholders with a bit of life in them. Swap in yours.
          </motion.p>
        </motion.header>

        <div className="mt-8 flex flex-wrap gap-1.5" role="group" aria-label="Kinds of template">
          {['All', ...TEMPLATE_KINDS].map((k) => (
            <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)} className="chip">
              {k}
            </button>
          ))}
        </div>

        <ul className="mt-8 columns-2 gap-4 sm:columns-3 lg:columns-4 [&>li]:mb-4">
          {list.map((t) => (
            <li key={t.id} className="break-inside-avoid">
              <a href={templateLink(t.id)} className="group block rounded-2xl border border-gold/15 bg-ivory/[0.035] p-2.5 transition-colors hover:border-gold/60 hover:bg-ivory/[0.07]">
                <img
                  src={templateImage(t.id)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={560}
                  height={Math.round((560 * t.h) / t.w)}
                  className="block h-auto w-full rounded-lg transition-transform duration-500 ease-[var(--ease-atelier)] group-hover:scale-[1.015]"
                  draggable={false}
                />
                <span className="mt-2.5 flex items-baseline justify-between gap-2 px-1 pb-0.5">
                  <span className="truncate text-[14px] font-medium text-ivory">{t.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-ivory/45">
                    {t.w}×{t.h}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[14px] text-ivory/50">
          Or skip all of this and <a href="#workspace" className="text-gold-light underline decoration-gold/40 underline-offset-4 hover:decoration-gold">start on an empty page</a>.
        </p>
      </div>
    </section>
  );
}
