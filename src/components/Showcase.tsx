import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import {
  ArrowRight,
  Captions,
  ChartColumn,
  Columns3,
  Film,
  FlaskConical,
  Layers,
  LayoutTemplate,
  Monitor,
  MousePointer2,
  Music,
  Orbit,
  Palette,
  Play,
  Ruler,
  Scissors,
  Shapes,
  Smartphone,
  Tag,
  Type,
  type LucideIcon,
} from 'lucide-react';
import { Status } from './Atmosphere';
import { CATALOG } from '../lib/catalog';
import { EASE } from '../lib/motion';
import { templateImage, templateLink } from '../lib/templateImages';

interface Mode {
  id: string;
  name: string;
  line: string;
  body: string;
  tools: [LucideIcon, string][];
  art: string;
  cta: string;
  soon?: boolean;
}

const MODES: Mode[] = [
  {
    id: 'design',
    name: 'Graphic Design',
    line: 'Posters, cards, labels and social posts.',
    body: 'Ninety-four shapes, twenty-three pattern generators, curved text and one-tap recolouring. Every piece of a template stays editable.',
    tools: [
      [Shapes, 'Shapes'],
      [Type, 'Type'],
      [Orbit, 'Patterns'],
      [Palette, 'Colour'],
      [Layers, 'Layers'],
    ],
    art: 'gig-poster',
    cta: 'Open a poster',
  },
  {
    id: 'motion',
    name: 'Video & Animation',
    line: 'A timeline for clips, captions and movement.',
    body: 'Still being built, so it is not in the editor yet. Today Khayalume makes the still frames: thumbnails, covers and title cards.',
    tools: [
      [Scissors, 'Cut'],
      [Film, 'Clips'],
      [Music, 'Sound'],
      [Captions, 'Captions'],
      [Play, 'Preview'],
    ],
    art: 'yt-thumb',
    cta: 'Open a video thumbnail',
    soon: true,
  },
  {
    id: 'science',
    name: 'Scientific Illustrations',
    line: 'Figures, method diagrams and charts.',
    body: 'Labelled figures and step-by-step diagrams, with bar, line and donut charts drawn from the numbers you type in.',
    tools: [
      [FlaskConical, 'Symbols'],
      [ChartColumn, 'Charts'],
      [Tag, 'Labels'],
      [Ruler, 'Guides'],
      [Layers, 'Layers'],
    ],
    art: 'science-figure',
    cta: 'Open a labelled figure',
  },
  {
    id: 'web',
    name: 'Web Design',
    line: 'Page mock-ups at screen size.',
    body: 'Hero sections and pricing tables laid out 1440 wide, ready to hand to whoever builds the site. It draws the page. It does not publish one.',
    tools: [
      [LayoutTemplate, 'Sections'],
      [Columns3, 'Grid'],
      [Monitor, 'Desktop'],
      [Smartphone, 'Phone'],
      [MousePointer2, 'Buttons'],
    ],
    art: 'web-hero',
    cta: 'Open a landing page',
  },
];

/** What sits on the mock canvas for each mode. */
function Canvas({ mode }: { mode: Mode }) {
  const t = CATALOG.find((c) => c.id === mode.art)!;
  const ratio = t.w / t.h;
  const art = <img src={templateImage(t.id)} alt={`${t.name} template`} className="mono-art block h-full w-full" draggable={false} />;

  if (mode.id === 'motion') {
    return (
      <div className="flex h-full w-full flex-col gap-3 p-4 sm:p-6">
        <div className="grid min-h-0 flex-1 place-items-center [container-type:size]">
          <div className="relative" style={{ aspectRatio: `${ratio}`, width: `min(100cqw, ${100 * ratio}cqh)` }}>
            {art}
          </div>
        </div>
        {/* A drawing of a timeline, not a working one. */}
        <div className="relative shrink-0 space-y-1.5 rounded-xl border border-ink/10 bg-paper p-2.5" aria-hidden>
          {[
            [8, 46, 'bg-ink'],
            [30, 52, 'bg-ink/45'],
            [4, 70, 'bg-ink/20'],
          ].map(([from, width, tone], i) => (
            <div key={i} className="h-3.5 rounded-full bg-ink/[0.05]">
              <div className={`h-full rounded-full ${tone}`} style={{ marginLeft: `${from}%`, width: `${width}%` }} />
            </div>
          ))}
          <motion.span className="absolute inset-y-1.5 w-px bg-ink" initial={{ left: '12%' }} animate={{ left: '78%' }} transition={{ duration: 5, ease: 'linear', repeat: Infinity, repeatType: 'reverse' }} />
        </div>
      </div>
    );
  }

  if (mode.id === 'web') {
    return (
      <div className="grid h-full w-full place-items-center p-4 sm:p-8 [container-type:size]">
        <div className="overflow-hidden rounded-xl border border-ink/15 bg-paper shadow-[0_24px_50px_-28px_rgba(0,0,0,0.45)]" style={{ width: `min(100cqw, ${(100 - 9) * ratio}cqh)` }}>
          <div className="flex h-7 items-center gap-1.5 border-b border-ink/10 px-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2 rounded-full bg-ink/15" />
            ))}
            <span className="ml-2 h-3.5 flex-1 rounded-full bg-ink/[0.06]" />
          </div>
          <div style={{ aspectRatio: `${ratio}` }}>{art}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid h-full w-full place-items-center p-5 sm:p-8 [container-type:size]">
      <div className="relative shadow-[0_24px_50px_-24px_rgba(0,0,0,0.45)]" style={{ aspectRatio: `${ratio}`, width: `min(100cqw, ${100 * ratio}cqh)` }}>
        {art}
        <span aria-hidden className="pointer-events-none absolute -inset-1.5 border border-ink">
          {['-left-1 -top-1', '-right-1 -top-1', '-bottom-1 -left-1', '-bottom-1 -right-1'].map((pos) => (
            <span key={pos} className={`absolute size-2 border border-ink bg-paper ${pos}`} />
          ))}
        </span>
      </div>
    </div>
  );
}

function Mock({ mode }: { mode: Mode }) {
  return (
    <div className="mono-group overflow-hidden rounded-[22px] border border-ink/10 bg-raised shadow-[0_60px_110px_-60px_rgba(0,0,0,0.4)]">
      <div className="flex h-12 items-center gap-3 border-b border-ink/10 px-4">
        <span className="flex gap-1.5" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-2.5 rounded-full bg-ink/15" />
          ))}
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={mode.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }} className="flex items-center gap-2 text-[13px] font-medium text-ink">
            {mode.name} {mode.soon && <Status />}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="grid grid-cols-[60px_minmax(0,1fr)] sm:grid-cols-[84px_minmax(0,1fr)]">
        {/* The tool rail: the same five slots, refilled for each mode. */}
        <ul className="flex flex-col gap-1 border-r border-ink/10 p-2" aria-label={`${mode.name} tools`}>
          {mode.tools.map(([Icon, label], i) => (
            <li key={i} className={`grid h-[52px] place-items-center rounded-xl sm:h-[58px] ${i === 0 ? 'bg-ink text-paper' : 'text-ink/70'}`}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`${mode.id}-${label}`}
                  initial={{ opacity: 0, y: 10, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.8 }}
                  transition={{ duration: 0.3, ease: EASE, delay: i * 0.04 }}
                  className="flex flex-col items-center gap-1"
                >
                  <Icon className="size-[18px]" strokeWidth={1.7} aria-hidden />
                  <span className="hidden text-[10px] font-medium sm:block">{label}</span>
                </motion.span>
              </AnimatePresence>
            </li>
          ))}
        </ul>
        <div className="dot-field relative h-[42svh] min-h-[240px] sm:h-[52svh] lg:h-[min(60svh,560px)]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, scale: 0.94, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
              transition={{ duration: 0.45, ease: EASE }}
              className="absolute inset-0"
            >
              <Canvas mode={mode} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/**
 * The studio, pinned. The section is four screens tall; the mock stays put while
 * the scroll position picks which of the four modes it shows.
 */
export function Showcase() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const bar = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.4 });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!reduce) setAt(Math.min(MODES.length - 1, Math.max(0, Math.floor(v * MODES.length))));
  });

  // Tapping a mode scrolls to the stretch of the section that shows it.
  const go = (i: number) => {
    const el = ref.current;
    if (reduce || !el) return setAt(i);
    const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + span * ((i + 0.5) / MODES.length), behavior: 'smooth' });
  };

  // On a phone the modes are a row of tabs: keep the current one in view.
  const tabs = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const list = tabs.current;
    const tab = list?.children[at] as HTMLElement | undefined;
    if (list && tab && list.scrollWidth > list.clientWidth) list.scrollTo({ left: tab.offsetLeft - 16, behavior: 'smooth' });
  }, [at]);

  const mode = MODES[at];

  return (
    <section id="studio" ref={ref} className="relative" style={{ height: reduce ? undefined : `${MODES.length * 100 + 40}svh` }}>
      {/* Lets the "Video & Motion" link in the nav land on the second mode. */}
      <span id="motion" aria-hidden className="absolute top-[34%] h-px w-px" />
      <div className={`${reduce ? 'py-20' : 'sticky top-0 h-[100svh]'} flex items-center overflow-hidden px-4 pt-16`}>
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-[minmax(0,1fr)] items-center gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14">
          <div className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink/55">The studio</p>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.6vw,4rem)] leading-[0.98] tracking-[-0.02em] text-ink">
              One canvas, <em>four ways</em> to use it.
            </h2>

            <ol ref={tabs} className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-8 lg:block lg:space-y-1 lg:px-0">
              {MODES.map((m, i) => (
                <li key={m.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-pressed={i === at}
                    className={`flex w-full items-baseline gap-3 rounded-full border px-4 py-2 text-left transition-colors duration-300 lg:rounded-2xl lg:border-0 lg:px-0 lg:py-2.5 ${
                      i === at ? 'border-ink bg-ink text-paper lg:bg-transparent lg:text-ink' : 'border-ink/12 text-ink/45 hover:text-ink/80'
                    }`}
                  >
                    <span className="hidden font-mono text-[11px] lg:block">0{i + 1}</span>
                    <span className="whitespace-nowrap text-[13px] font-medium lg:font-display lg:text-[1.7rem] lg:leading-none">{m.name}</span>
                    {m.soon && <Status className={`hidden lg:inline-flex ${i === at ? '' : 'opacity-60'}`} />}
                  </button>
                </li>
              ))}
            </ol>

            <div className="mt-4 min-h-[104px] lg:mt-7 lg:min-h-[170px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={mode.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35, ease: EASE }}>
                  <p className="text-[15px] font-medium text-ink sm:text-[17px]">{mode.line}</p>
                  <p className="mt-1.5 max-w-[440px] text-[14px] leading-[1.6] text-ink/70 sm:text-[15px]">{mode.body}</p>
                  <a href={templateLink(mode.art)} className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                    {mode.cta} <ArrowRight className="size-4" aria-hidden />
                  </a>
                </motion.div>
              </AnimatePresence>
            </div>

            {!reduce && (
              <div className="mt-5 hidden h-px w-full max-w-[440px] bg-ink/12 lg:block" aria-hidden>
                <motion.div style={{ scaleX: bar }} className="h-full origin-left bg-ink" />
              </div>
            )}
          </div>

          <Mock mode={mode} />
        </div>
      </div>
    </section>
  );
}
