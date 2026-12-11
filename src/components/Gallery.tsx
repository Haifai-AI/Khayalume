import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CATALOG, TEMPLATE_KINDS, type CatalogTemplate } from '../lib/catalog';
import { inView, rise, stagger } from '../lib/motion';
import { templateImage, templateLink } from '../lib/templateImages';

/** One strip of cards. It scrolls sideways by hand, and drifts sideways as the page scrolls. */
function Row({ list, x, innerRef }: { list: CatalogTemplate[]; x: MotionValue<number>; innerRef: (el: HTMLDivElement | null) => void }) {
  return (
    <div ref={innerRef} className="no-scrollbar overflow-x-auto overscroll-x-contain">
      <motion.ul style={{ x }} className="flex w-max gap-4 px-[max(1rem,calc((100vw-1180px)/2))] will-change-transform">
        {list.map((t) => (
          <li key={t.id} className="shrink-0">
            <a href={templateLink(t.id)} className="mono-group group block rounded-2xl border border-ink/10 bg-paper p-2.5 transition-colors duration-300 hover:border-ink/50">
              <span className="block h-[200px] overflow-hidden rounded-lg bg-panel sm:h-[250px]" style={{ aspectRatio: `${t.w} / ${t.h}` }}>
                <img src={templateImage(t.id)} alt="" loading="lazy" decoding="async" className="mono-art block h-full w-full transition-transform duration-700 ease-[var(--ease-atelier)] group-hover:scale-[1.03]" draggable={false} />
              </span>
              <span className="mt-2.5 flex items-baseline justify-between gap-3 px-1 pb-0.5">
                <span className="truncate text-[13px] font-medium text-ink">{t.name}</span>
                <span className="shrink-0 text-[11px] uppercase tracking-[0.12em] text-ink/50">{t.kind}</span>
              </span>
            </a>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}

export function Gallery() {
  const reduce = useReducedMotion();
  const [kind, setKind] = useState('All');
  const section = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] });
  // The two rows slide in opposite directions as the page moves past them.
  const drift = reduce ? 0 : 90;
  const x1 = useTransform(scrollYProgress, [0, 1], [drift, -drift]);
  const x2 = useTransform(scrollYProgress, [0, 1], [-drift, drift]);

  const list = CATALOG.filter((t) => kind === 'All' || t.kind === kind);
  const half = Math.ceil(list.length / 2);
  const split = [list.slice(0, half), list.slice(half)];

  const nudge = (dir: number) => rows.current.forEach((r) => r?.scrollBy({ left: dir * r.clientWidth * 0.7, behavior: 'smooth' }));
  const pick = (k: string) => {
    setKind(k);
    rows.current.forEach((r) => r?.scrollTo({ left: 0 }));
  };

  return (
    <section id="templates" ref={section} className="relative overflow-x-clip py-24 sm:py-32">
      <div className="mx-auto max-w-[1180px] px-4">
        <motion.header variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={inView} className="max-w-[720px]">
          <motion.p variants={rise} className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink/55">
            Templates
          </motion.p>
          <motion.h2 variants={rise} className="mt-3 font-display text-[clamp(2.4rem,5.6vw,4.6rem)] leading-[0.98] tracking-[-0.02em] text-ink">
            <span className="lining-nums">{CATALOG.length}</span> layouts, <em>every piece</em> editable.
          </motion.h2>
          <motion.p variants={rise} className="mt-5 max-w-[560px] text-[17px] leading-[1.6] text-ink/70">
            Shown here in black and white to match the room. Point at one to see its colours, then open it and change them.
          </motion.p>
        </motion.header>

        <div className="mt-9 flex items-center gap-3">
          <div className="no-scrollbar -mx-4 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="group" aria-label="Kinds of template">
            {['All', ...TEMPLATE_KINDS].map((k) => (
              <button key={k} type="button" aria-pressed={k === kind} onClick={() => pick(k)} className="tab shrink-0">
                {k}
              </button>
            ))}
          </div>
          <div className="hidden shrink-0 gap-1.5 sm:flex">
            {[
              { dir: -1, label: 'Earlier templates', Icon: ArrowLeft },
              { dir: 1, label: 'More templates', Icon: ArrowRight },
            ].map(({ dir, label, Icon }) => (
              <button key={label} type="button" onClick={() => nudge(dir)} aria-label={label} title={label} className="grid size-10 place-items-center rounded-full border border-ink/12 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper">
                <Icon className="size-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        <Row list={split[0]} x={x1} innerRef={(el) => void (rows.current[0] = el)} />
        {split[1].length > 0 && <Row list={split[1]} x={x2} innerRef={(el) => void (rows.current[1] = el)} />}
      </div>

      <p className="mx-auto mt-8 max-w-[1180px] px-4 text-[14px] text-ink/60">
        Or skip the templates and{' '}
        <a href="#workspace/new/custom" className="font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
          start on an empty page
        </a>
        .
      </p>
    </section>
  );
}
