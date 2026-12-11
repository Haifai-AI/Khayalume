import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { LogoMark } from './Atmosphere';
import { ThemeSwitch } from './ThemeSwitch';
import { templateLink } from '../lib/templateImages';
import { useTheme } from '../lib/theme';

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: 'Product',
    links: [
      ['The studio', '#studio'],
      ['Templates', '#templates'],
      ['What is built, what is next', '#ecosystem'],
      ['Pricing', '#pricing'],
    ],
  },
  {
    title: 'Create',
    links: [
      ['A presentation', templateLink('deck-title')],
      ['A poster', templateLink('atelier-poster')],
      ['A social post', templateLink('insta-quote')],
      ['A scientific figure', templateLink('science-figure')],
      ['A web page mock-up', templateLink('web-hero')],
    ],
  },
  {
    title: 'Account',
    links: [
      ['Log in', '#login'],
      ['Sign up', '#signup'],
      ['Open the editor', '#workspace'],
    ],
  },
];

/**
 * The close of the page. The background runs from the page colour to its opposite
 * as the section scrolls in: white to matte black, or the reverse on the black theme.
 */
export function Finale() {
  const reduce = useReducedMotion();
  const theme = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.25'] });
  const [from, to] = theme === 'dark' ? ['#0a0a0a', '#ffffff'] : ['#ffffff', '#0a0a0a'];
  const backgroundColor = useTransform(scrollYProgress, [0, 0.85], reduce ? [to, to] : [from, to]);
  const opacity = useTransform(scrollYProgress, [0.35, 0.95], [reduce ? 1 : 0, 1]);

  return (
    <motion.div ref={ref} style={{ backgroundColor }} className="invert-theme relative z-10">
      <motion.div style={{ opacity }}>
        <section className="px-4 pb-24 pt-32 text-center sm:pb-32 sm:pt-44">
          <LogoMark className="h-24 w-20 sm:h-28 sm:w-24" label="" />
          <h2 className="mx-auto mt-8 max-w-[900px] font-display text-[clamp(2.8rem,8vw,6.4rem)] leading-[0.95] tracking-[-0.025em] text-ink">
            The page is empty. <em>That is the good part.</em>
          </h2>
          <p className="mx-auto mt-6 max-w-[480px] text-[17px] leading-[1.6] text-ink/70">Free to use, nothing to install and no account to make. Open it and start.</p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <a href="#workspace" className="btn-main shimmer inline-flex items-center gap-2 rounded-full px-8 py-4 text-[15px] font-semibold">
              Start Creating Free <ArrowRight className="size-4" aria-hidden />
            </a>
            <a href="#templates" className="inline-flex items-center gap-2 rounded-full border border-ink/25 px-7 py-4 text-[15px] font-medium text-ink transition-colors hover:border-ink/70">
              Browse the templates
            </a>
          </div>
        </section>

        <footer className="border-t border-ink/15 px-4 pb-10 pt-14">
          <div className="mx-auto grid max-w-[1180px] gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <a href="#top" className="flex items-center gap-2.5">
                <LogoMark className="h-9 w-8" label="" />
                <span className="font-display text-[1.7rem] leading-none text-ink">Khayalume</span>
              </a>
              <p className="mt-4 max-w-[260px] text-[14px] leading-[1.6] text-ink/65">
                <span lang="ar" dir="rtl" className="font-arabic text-ink">
                  خَيَال
                </span>{' '}
                is Arabic for imagination. Lume is light.
              </p>
              <ThemeSwitch labels className="mt-5" />
            </div>
            {COLUMNS.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ink/55">{col.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <a href={href} className="text-[15px] text-ink/80 transition-colors hover:text-ink">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="mx-auto mt-12 flex max-w-[1180px] flex-col justify-between gap-2 border-t border-ink/15 pt-6 text-[13px] text-ink/55 sm:flex-row">
            <p>© 2026 Khayalume</p>
            <p>Anything marked Soon on this page is planned, not built.</p>
          </div>
        </footer>
      </motion.div>
    </motion.div>
  );
}
