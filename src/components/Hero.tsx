import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { Atom, Clapperboard, LayoutTemplate, LoaderCircle, PenTool, Sparkles, WandSparkles, type LucideIcon } from 'lucide-react';
import { classifyPrompt, DISCIPLINES, SWATCHES, type DisciplineId } from '../lib/disciplines';
import { EASE } from '../lib/motion';
import { HeroWidgets } from './HeroWidgets';
import { PreviewWindow } from './preview/PreviewWindow';

const ICONS: Record<DisciplineId, LucideIcon> = {
  graphic: PenTool,
  motion: Clapperboard,
  science: Atom,
  web: LayoutTemplate,
};

const SUGGESTIONS = [
  'A cinematic product reveal with drifting gold light',
  'A labeled diagram of the caffeine molecule',
  'A landing page for a luxury perfume house',
  'An art-deco poster for a calligraphy exhibition',
];

const HEADLINE: { text: string; gold?: boolean }[][] = [
  [{ text: 'Where' }, { text: 'Imagination', gold: true }],
  [{ text: 'Takes' }, { text: 'Form.' }],
];

export function Hero() {
  const reduce = useReducedMotion();
  const [discipline, setDiscipline] = useState<DisciplineId>('graphic');
  const [accent, setAccent] = useState(SWATCHES[0].hex);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);
  const [touched, setTouched] = useState(false); // stops the auto tour once the visitor takes over
  const [hovering, setHovering] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const heroVisible = useInView(sectionRef, { amount: 0.3 });

  // Normalised cursor (-1..1 from viewport centre), spring-smoothed for widget parallax.
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const spring = { stiffness: 55, damping: 16, mass: 0.8 };
  const mx = useSpring(rawX, spring);
  const my = useSpring(rawY, spring);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduce, rawX, rawY]);

  // Gentle guided tour through the disciplines until the visitor interacts.
  useEffect(() => {
    if (reduce || touched || hovering || generating || !heroVisible) return;
    const id = window.setTimeout(() => {
      const i = DISCIPLINES.findIndex((d) => d.id === discipline);
      setDiscipline(DISCIPLINES[(i + 1) % DISCIPLINES.length].id);
    }, 6500);
    return () => window.clearTimeout(id);
  }, [discipline, reduce, touched, hovering, generating, heroVisible]);

  // ⌘K / Ctrl+K focuses the command bar.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const generate = (text: string) => {
    const value = text.trim();
    if (!value || generating) return;
    setTouched(true);
    setPrompt(value);
    setGenerating(true);
    const target = classifyPrompt(value);
    window.setTimeout(() => setDiscipline(target), 700);
    window.setTimeout(() => {
      setGenerating(false);
      setLastPrompt(value);
    }, 1650);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    generate(prompt);
  };

  const selectTab = (id: DisciplineId) => {
    setTouched(true);
    setDiscipline(id);
  };

  const onTabKey = (e: KeyboardEvent, i: number) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (i + delta + DISCIPLINES.length) % DISCIPLINES.length;
    selectTab(DISCIPLINES[next].id);
    tabsRef.current[next]?.focus();
  };

  let wordIndex = 0;

  return (
    <section ref={sectionRef} id="studio" className="relative px-4 pb-24 pt-32 sm:pt-40">
      <HeroWidgets mx={mx} my={my} accent={accent} setAccent={setAccent} discipline={discipline} />

      <div className="relative z-10 mx-auto max-w-[1080px] text-center">
        <motion.p
          initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1, ease: EASE, delay: 0.25 }}
          className="glass mx-auto inline-flex items-center gap-3 rounded-full px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.28em] text-ivory/80"
        >
          <Sparkles className="size-3.5 text-gold" />
          The Living Atelier
          <span className="h-3 w-px bg-gold/40" />
          <span lang="ar" dir="rtl" className="font-arabic text-[15px] normal-case tracking-normal text-gold">
            خَيَالُوم
          </span>
        </motion.p>

        <h1 className="mt-7 font-display text-[clamp(3.1rem,7.4vw,6.9rem)] font-medium leading-[0.9] tracking-[-0.02em] text-ivory">
          {HEADLINE.map((line, li) => (
            <span key={li} className="block">
              {line.map((w) => {
                const delay = 0.4 + wordIndex++ * 0.12;
                return (
                  <motion.span
                    key={w.text}
                    initial={{ opacity: 0, y: 40, filter: 'blur(16px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 1.2, ease: EASE, delay }}
                    className={`inline-block px-[0.12em] ${w.gold ? 'gold-text italic' : ''}`}
                  >
                    {w.text}
                  </motion.span>
                );
              })}
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 0.95 }}
          className="mx-auto mt-6 max-w-[560px] text-[15px] leading-relaxed text-ivory/65 sm:text-base"
        >
          One atelier for graphic design, presentations, motion, web, whiteboards and scientific illustration — with an AI
          co-creator that sketches alongside you.
        </motion.p>

        {/* AI command bar */}
        <motion.form
          onSubmit={onSubmit}
          initial={{ opacity: 0, y: 22, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.1, ease: EASE, delay: 1.1 }}
          className="glass glass-deep relative mx-auto mt-10 flex max-w-[740px] items-center gap-2 rounded-2xl p-2 pl-4 sm:gap-3 sm:pl-5"
        >
          <span className="prompt-ring" aria-hidden />
          <WandSparkles className="size-5 shrink-0 text-gold" strokeWidth={1.6} />
          <label htmlFor="atelier-prompt" className="sr-only">
            Describe what you want to create
          </label>
          <input
            ref={inputRef}
            id="atelier-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe a presentation, animation, or scientific diagram..."
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-3 text-[15px] text-ivory placeholder:text-ivory/40 focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded-md border border-gold/25 px-1.5 py-0.5 font-sans text-[10px] text-ivory/45 md:block">
            ⌘K
          </kbd>
          <button
            type="submit"
            disabled={generating}
            className="btn-gold shimmer inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold disabled:cursor-wait sm:px-5"
          >
            {generating ? <LoaderCircle className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            <span className="hidden sm:inline">{generating ? 'Composing' : 'Generate'}</span>
          </button>
        </motion.form>

        <motion.ul
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.35 }}
          className="mx-auto mt-4 flex max-w-[760px] flex-wrap justify-center gap-2"
          aria-label="Prompt suggestions"
        >
          {SUGGESTIONS.map((s) => (
            <li key={s}>
              <button
                type="button"
                onClick={() => generate(s)}
                className="rounded-full border border-gold/20 bg-velvet/40 px-3 py-1.5 text-[12px] text-ivory/60 transition-colors duration-300 hover:border-gold/50 hover:text-ivory"
              >
                {s}
              </button>
            </li>
          ))}
        </motion.ul>

        {/* Discipline switcher */}
        <motion.div
          id="disciplines-switcher"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: EASE, delay: 1.45 }}
          className="mt-14 flex justify-center"
        >
          <div role="tablist" aria-label="Disciplines" className="glass flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none]">
            {DISCIPLINES.map((d, i) => {
              const Icon = ICONS[d.id];
              const active = d.id === discipline;
              return (
                <button
                  key={d.id}
                  ref={(el) => {
                    tabsRef.current[i] = el;
                  }}
                  id={`tab-${d.id}`}
                  role="tab"
                  aria-selected={active}
                  aria-controls="preview-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => selectTab(d.id)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`relative shrink-0 rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors duration-300 ${
                    active ? 'text-velvet' : 'text-ivory/65 hover:text-ivory'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="discipline-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      className="btn-gold absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <Icon className="size-4" strokeWidth={1.8} />
                    {d.label}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Live workspace preview */}
        <motion.div
          initial={{ opacity: 0, y: 60, filter: 'blur(18px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transitionEnd: { filter: 'none' } }}
          transition={{ duration: 1.4, ease: EASE, delay: 1.55 }}
          className="relative mt-6"
        >
          <div aria-hidden className="absolute inset-x-0 -inset-y-6 -z-10 rounded-[48px] xl:-inset-x-10 bg-[radial-gradient(60%_60%_at_50%_40%,rgba(205,170,125,0.16),transparent_70%)]" />
          <PreviewWindow
            discipline={discipline}
            accent={accent}
            generating={generating}
            lastPrompt={lastPrompt}
            onPointerEnter={() => setHovering(true)}
            onPointerLeave={() => setHovering(false)}
          />
        </motion.div>
      </div>
    </section>
  );
}
