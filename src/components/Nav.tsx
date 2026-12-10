import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { LogoMark } from './Atmosphere';
import { ThemeSwitch } from './ThemeSwitch';
import { EASE } from '../lib/motion';

const LINKS = [
  { label: 'Tools', href: '#tools' },
  { label: 'Templates', href: '#templates' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Questions', href: '#questions' },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4"
    >
      <div className="relative w-full max-w-[1120px]">
        <nav aria-label="Primary" className={`glass flex items-center gap-2 rounded-full py-1.5 pl-2.5 pr-1.5 transition-colors duration-500 ${scrolled ? 'glass-deep' : ''}`}>
          <a href="#top" className="group flex items-center gap-2.5 rounded-full pr-2" aria-label="Khayalume, back to the top">
            <span className="grid size-10 place-items-center rounded-full bg-ink/5 ring-1 ring-ink/10">
              <LogoMark className="h-[30px] w-[26px] transition-transform duration-700 group-hover:scale-110" label="" />
            </span>
            <span className="font-display text-[1.35rem] font-medium leading-none text-ink">Khayalume</span>
          </a>

          <ul className="mx-auto hidden items-center lg:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="block rounded-full px-3.5 py-2 text-[13px] font-medium text-ink/75 transition-colors duration-300 hover:bg-ink/[0.06] hover:text-ink">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <ThemeSwitch className="ml-auto lg:ml-0" />
          <a href="#login" className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-ink/80 transition-colors hover:bg-ink/[0.06] hover:text-ink lg:block">
            Log in
          </a>
          <a href="#signup" className="hidden rounded-full border border-ink/25 px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:border-ink/60 lg:block">
            Sign up
          </a>
          <a href="#workspace" className="btn-main hidden items-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-semibold sm:inline-flex">
            Open the editor
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-10 shrink-0 place-items-center rounded-full text-ink/85 ring-1 ring-accent/25 lg:hidden"
          >
            {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
          {/* How far down the page you are: a hairline along the base of the pill. */}
          <span aria-hidden className="pointer-events-none absolute inset-x-8 bottom-0 h-px overflow-hidden">
            <motion.span style={{ scaleX: progress }} className="block h-full origin-left bg-gradient-to-r from-accent/0 via-accent to-accent-hi" />
          </span>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE }}
              className="glass glass-deep absolute inset-x-0 top-[calc(100%+10px)] rounded-3xl p-3 lg:hidden"
            >
              <ul className="flex flex-col">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3 font-display text-xl text-ink/90 hover:bg-ink/10">
                      {l.label}
                      <ArrowRight className="size-4 text-accent" />
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <a href="#login" onClick={() => setOpen(false)} className="rounded-2xl border border-ink/20 px-5 py-3 text-center text-sm font-semibold text-ink">
                  Log in
                </a>
                <a href="#signup" onClick={() => setOpen(false)} className="rounded-2xl border border-ink/20 px-5 py-3 text-center text-sm font-semibold text-ink">
                  Sign up
                </a>
              </div>
              <a href="#workspace" onClick={() => setOpen(false)} className="btn-main mt-2 flex items-center justify-center gap-1.5 rounded-2xl px-5 py-3 text-sm font-semibold sm:hidden">
                Open the editor <ArrowRight className="size-4" />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
