import { useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  AlignLeft,
  ArrowRight,
  ArrowUpRight,
  Bold,
  ChartColumn,
  Clapperboard,
  FileText,
  FlaskConical,
  Globe,
  Image as ImageIcon,
  Italic,
  Layers,
  LayoutGrid,
  Palette,
  PencilRuler,
  Presentation,
  Scaling,
  Search,
  Shapes,
  Sparkles,
  Type,
  Underline,
  type LucideIcon,
} from 'lucide-react';
import { Status } from './Atmosphere';
import { CATALOG, type CatalogTemplate } from '../lib/catalog';
import { EASE } from '../lib/motion';
import { templateImage, templateLink } from '../lib/templateImages';

// ───────────────────────── Template search ─────────────────────────
/** Everyday words people type, and the kind of template they mean by them. */
const WORDS: Record<string, string[]> = {
  Posters: ['poster', 'flyer', 'event', 'gig', 'concert', 'exhibition', 'film', 'cinema'],
  Social: ['instagram', 'social', 'post', 'story', 'youtube', 'thumbnail', 'podcast', 'banner', 'quote', 'sale'],
  Slides: ['slide', 'presentation', 'deck', 'pitch', 'keynote', 'agenda'],
  Print: ['invitation', 'wedding', 'certificate', 'menu', 'ticket', 'label', 'print', 'cafe', 'jar'],
  Cards: ['card', 'business', 'eid', 'thank', 'logo', 'monogram', 'greeting'],
  Web: ['web', 'website', 'landing', 'pricing', 'site', 'shop', 'homepage'],
  Science: ['science', 'scientific', 'figure', 'diagram', 'method', 'lab', 'infographic', 'chart', 'biology'],
};

function findTemplates(query: string): CatalogTemplate[] {
  const tokens = query.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length > 1);
  if (!tokens.length) return [];
  return CATALOG.map((t) => {
    const name = t.name.toLowerCase();
    const words = [t.kind.toLowerCase(), t.tag.toLowerCase(), ...(WORDS[t.kind] ?? [])];
    let score = 0;
    for (const token of tokens) {
      if (name.includes(token)) score += 3;
      if (words.some((w) => w.startsWith(token) || token.startsWith(w))) score += 2;
    }
    return { t, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((r) => r.t);
}

function PromptBar() {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => findTemplates(query), [query]);
  const typed = query.trim().length > 1;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!typed) {
      input.current?.focus();
      return;
    }
    // No AI behind this yet: open the closest template, or the size picker when nothing fits.
    window.location.hash = results[0] ? templateLink(results[0].id) : '#workspace/new/custom';
  };

  return (
    <div
      id="search"
      className="relative mx-auto mt-10 max-w-[720px] text-left"
      onFocus={() => setOpen(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <form onSubmit={submit} role="search" className="glass flex items-center gap-2 rounded-full p-1.5 pl-5">
        <Search className="size-[18px] shrink-0 text-ink/55" aria-hidden />
        <input
          ref={input}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          placeholder="Search templates or describe what you want AI to design..."
          aria-label="Search templates, or describe a design"
          autoComplete="off"
          enterKeyHint="search"
          className="h-11 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-ink/45 [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="submit" className="btn-main inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-5 text-[14px] font-semibold">
          <Sparkles className="size-4" aria-hidden />
          Generate
        </button>
      </form>

      <AnimatePresence>
        {open && typed && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="glass glass-deep absolute inset-x-0 top-[calc(100%+8px)] z-30 rounded-3xl p-2"
          >
            {results.length ? (
              <ul aria-label="Matching templates">
                {results.map((t, i) => (
                  <li key={t.id}>
                    <a href={templateLink(t.id)} className="mono-group flex items-center gap-3 rounded-2xl p-2 hover:bg-ink/5">
                      <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg bg-panel">
                        <img src={templateImage(t.id)} alt="" className="mono-art h-full w-full object-contain" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium text-ink">{t.name}</span>
                        <span className="block text-[12px] text-ink/60">
                          {t.kind} · {t.w} × {t.h}
                        </span>
                      </span>
                      {i === 0 && <span className="hidden text-[11px] text-ink/55 sm:block">Generate opens this one</span>}
                      <ArrowUpRight className="size-4 shrink-0 text-ink/50" aria-hidden />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 py-3 text-[14px] text-ink/70">No template fits that yet. Generate will open the size picker so you can start from a blank page.</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-3 text-center text-[13px] text-ink/60">
        AI generation is not switched on yet. For now, Generate opens the closest of our {CATALOG.length} templates.
      </p>
    </div>
  );
}

// ───────────────────────── Quick create ─────────────────────────
const QUICK: { label: string; Icon: LucideIcon; href?: string }[] = [
  { label: 'Docs', Icon: FileText, href: '#workspace/new/blank-1240x1754-document' },
  { label: 'Whiteboards', Icon: PencilRuler, href: '#workspace/new/blank-3840x2160-whiteboard' },
  { label: 'Presentations', Icon: Presentation, href: templateLink('deck-title') },
  { label: 'Graphic Design', Icon: Palette, href: templateLink('atelier-poster') },
  { label: 'Video', Icon: Clapperboard },
  { label: 'Animation', Icon: Sparkles },
  { label: 'Websites', Icon: Globe, href: templateLink('web-hero') },
  { label: 'Scientific', Icon: FlaskConical, href: templateLink('science-figure') },
  { label: 'Infographics', Icon: ChartColumn, href: templateLink('deck-stats') },
  { label: 'Custom Size', Icon: Scaling, href: '#workspace/new/custom' },
];

function QuickCreate() {
  const circle = 'grid size-14 place-items-center rounded-full border border-ink/10 bg-paper transition-colors duration-300';
  return (
    <ul aria-label="Start a new design" className="no-scrollbar -mx-4 mt-9 flex gap-1 overflow-x-auto px-4 pb-2 lg:mx-0 lg:justify-center lg:px-0">
      {QUICK.map(({ label, Icon, href }) => (
        <li key={label} className="w-[84px] shrink-0">
          {href ? (
            <a href={href} className="group flex flex-col items-center gap-2 rounded-2xl py-1 text-center">
              <span className={`${circle} text-ink group-hover:border-ink group-hover:bg-ink group-hover:text-paper`}>
                <Icon className="size-[22px]" strokeWidth={1.6} aria-hidden />
              </span>
              <span className="text-[12px] font-medium leading-tight text-ink/80 group-hover:text-ink">{label}</span>
            </a>
          ) : (
            <span className="flex flex-col items-center gap-2 py-1 text-center" aria-label={`${label}: coming soon`}>
              <span className={`${circle} relative text-ink/40`}>
                <Icon className="size-[22px]" strokeWidth={1.6} aria-hidden />
                <Status className="absolute -right-2 -top-1 !bg-paper !px-1.5 !text-[8px]" />
              </span>
              <span className="text-[12px] font-medium leading-tight text-ink/50">{label}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

// ───────────────────────── Workspace preview ─────────────────────────
const PAGES = ['open-studio', 'deck-title', 'insta-quote', 'science-figure'];
const RAIL: LucideIcon[] = [LayoutGrid, Shapes, Type, ImageIcon, Layers];
const LAYERS: [LucideIcon, string][] = [
  [Type, 'Heading'],
  [Type, 'Body text'],
  [Shapes, 'Shape'],
  [Palette, 'Pattern'],
  [ImageIcon, 'Background'],
];

function Workspace() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  // Tilted back at the top of the page; it lies flat and grows as you scroll towards it.
  const rotateX = useTransform(scrollY, [0, 560], [reduce ? 0 : 20, 0]);
  const scale = useTransform(scrollY, [0, 560], [reduce ? 1 : 0.9, 1]);
  const [at, setAt] = useState(0);
  const t = CATALOG.find((c) => c.id === PAGES[at])!;

  return (
    <div className="mx-auto mt-14 max-w-[1180px] [perspective:1800px] sm:mt-16">
      <motion.div
        style={{ rotateX, scale, transformOrigin: '50% 0%' }}
        className="mono-group overflow-hidden rounded-[22px] border border-ink/10 bg-raised shadow-[0_70px_120px_-60px_rgba(0,0,0,0.4)] will-change-transform"
      >
        <div className="flex h-12 items-center gap-3 border-b border-ink/10 px-4">
          <span className="flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2.5 rounded-full bg-ink/15" />
            ))}
          </span>
          <span className="truncate text-[13px] font-medium text-ink">{t.name}</span>
          <span className="hidden font-mono text-[11px] text-ink/50 sm:block">
            {t.w} × {t.h}
          </span>
          <a href={templateLink(t.id)} className="btn-main ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold">
            Open in the editor <ArrowRight className="size-3.5" aria-hidden />
          </a>
        </div>

        <div className="grid grid-cols-[52px_minmax(0,1fr)] md:grid-cols-[64px_minmax(0,1fr)_210px]">
          <div className="flex flex-col items-center gap-1 border-r border-ink/10 py-3" aria-hidden>
            {RAIL.map((Icon, i) => (
              <span key={i} className={`grid size-10 place-items-center rounded-xl ${i === 1 ? 'bg-ink text-paper' : 'text-ink/60'}`}>
                <Icon className="size-[18px]" strokeWidth={1.7} />
              </span>
            ))}
          </div>

          <div className="dot-field relative grid aspect-[4/3] place-items-center [container-type:size] md:aspect-auto md:h-[500px]">
            <div className="glass absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full px-2 py-1 text-ink sm:top-4" aria-hidden>
              <span className="hidden px-2 text-[12px] font-medium sm:block">Instrument Serif</span>
              <span className="hidden h-4 w-px bg-ink/15 sm:block" />
              <span className="px-1.5 font-mono text-[12px]">64</span>
              {[Bold, Italic, Underline, AlignLeft].map((Icon, i) => (
                <span key={i} className={`grid size-7 place-items-center rounded-full ${i === 0 ? 'bg-ink text-paper' : ''}`}>
                  <Icon className="size-3.5" />
                </span>
              ))}
              <span className="h-4 w-px bg-ink/15" />
              {['#0A0A0A', '#8A8A8A', '#E5E5E5'].map((c) => (
                <span key={c} className="size-4 rounded-full border border-ink/20" style={{ background: c }} />
              ))}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={t.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="relative mt-6"
                style={{ aspectRatio: `${t.w} / ${t.h}`, width: `min(74cqw, ${(72 * t.w) / t.h}cqh)` }}
              >
                <img src={templateImage(t.id)} alt={`${t.name} template on the canvas`} className="mono-art block h-full w-full shadow-[0_24px_50px_-24px_rgba(0,0,0,0.45)]" draggable={false} />
                <span aria-hidden className="pointer-events-none absolute -inset-1.5 border border-ink">
                  {['-left-1 -top-1', '-right-1 -top-1', '-bottom-1 -left-1', '-bottom-1 -right-1'].map((pos) => (
                    <span key={pos} className={`absolute size-2 border border-ink bg-paper ${pos}`} />
                  ))}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="hidden border-l border-ink/10 p-4 md:block" aria-hidden>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/55">Layers</p>
            <ul className="mt-3 space-y-1">
              {LAYERS.map(([Icon, label], i) => (
                <li key={label} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] ${i === 0 ? 'bg-ink/[0.06] font-medium text-ink' : 'text-ink/70'}`}>
                  <Icon className="size-3.5" /> {label}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/55">Palette</p>
            <div className="mt-3 flex gap-1.5">
              {['#0A0A0A', '#4D4D4D', '#8A8A8A', '#C9C9C9', '#F7F7F7'].map((c) => (
                <span key={c} className="size-7 rounded-full border border-ink/15" style={{ background: c }} />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-ink/10 px-4 py-3">
          <span className="mr-1 hidden text-[12px] text-ink/55 sm:block">Try another</span>
          {PAGES.map((id, i) => {
            const p = CATALOG.find((c) => c.id === id)!;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setAt(i)}
                aria-pressed={i === at}
                aria-label={`Show the ${p.name.toLowerCase()} template`}
                className={`h-12 w-14 shrink-0 overflow-hidden rounded-lg border bg-panel p-1 transition-colors ${i === at ? 'border-ink' : 'border-ink/10 hover:border-ink/40'}`}
              >
                <img src={templateImage(id)} alt="" className="mono-art h-full w-full object-contain" data-colour={i === at ? 'on' : undefined} />
              </button>
            );
          })}
          <span className="ml-auto hidden text-[12px] text-ink/55 md:block">A picture of the editor. The real one opens from any button on this page.</span>
        </div>
      </motion.div>
    </div>
  );
}

// ───────────────────────── Hero ─────────────────────────
export function Hero() {
  return (
    <section id="create" className="relative px-4 pb-20 pt-32 sm:pt-40 lg:pb-28">
      <div className="mx-auto max-w-[1040px] text-center">
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.05 }} className="inline-flex items-center gap-3 text-[13px] text-ink/65">
          <span lang="ar" dir="rtl" className="font-arabic text-xl leading-none text-ink">
            خَيَالُوم
          </span>
          <span className="h-px w-6 bg-ink/25" aria-hidden />
          A creative workspace in a browser tab
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.12 }}
          className="mt-6 font-display text-[clamp(3rem,9.4vw,7rem)] leading-[0.94] tracking-[-0.025em] text-ink"
        >
          Create everything.
          <br />
          <em>All in one</em> workspace.
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.22 }} className="mx-auto mt-6 max-w-[560px] text-[17px] leading-[1.6] text-ink/70">
          Posters, slides, cards, scientific figures and page mock-ups today. Video, animation and AI are being built, and are marked Soon until they arrive.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.3 }} className="relative z-20">
          <PromptBar />
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, delay: 0.42 }}>
          <QuickCreate />
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.4 }}>
        <Workspace />
      </motion.div>
    </section>
  );
}
