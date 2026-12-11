import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { LogoMark } from './Atmosphere';
import { ThemeSwitch } from './ThemeSwitch';
import { EASE } from '../lib/motion';

const LINKS = [
  { label: 'Design', href: '#studio' },
  { label: 'Video & Motion', href: '#motion' },
  { label: 'Templates', href: '#templates' },
  { label: 'AI Studio', href: '#ai' },
  { label: 'Marketplace', href: '#marketplace' },
  { label: 'Pricing', href: '#pricing' },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  // The menu closes itself if the window grows past the point where it is needed.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const close = () => wide.matches && setOpen(false);
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, []);

  return (
    <motion.header initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, ease: EASE }} className="fixed inset-x-0 top-0 z-50">
      <nav aria-label="Primary" className="glass-bar relative">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-2 px-4 sm:px-6">
          <a href="#top" className="group flex shrink-0 items-center gap-2.5 pr-2" aria-label="Khayalume, back to the top">
            <LogoMark className="h-8 w-7 transition-transform duration-700 group-hover:scale-110" label="" />
            <span className="font-display text-[1.6rem] leading-none text-ink">Khayalume</span>
          </a>

          <ul className="mx-auto hidden items-center lg:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="block rounded-full px-3 py-2 text-[13px] font-medium text-ink/70 transition-colors duration-300 hover:text-ink xl:px-3.5">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <ThemeSwitch className="ml-auto lg:ml-0" />
          <a href="#login" className="hidden rounded-full px-3 py-2 text-[13px] font-medium text-ink/80 transition-colors hover:text-ink sm:block">
            Log in
          </a>
          <a href="#workspace" className="btn-main hidden items-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-semibold sm:inline-flex">
            Start Creating
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="grid size-10 shrink-0 place-items-center rounded-full text-ink ring-1 ring-ink/10 lg:hidden"
          >
            {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
        </div>
        {/* How far down the page you are. */}
        <motion.span aria-hidden style={{ scaleX: progress }} className="absolute inset-x-0 -bottom-px block h-px origin-left bg-ink" />
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="glass glass-deep mx-3 mt-2 rounded-3xl p-3 lg:hidden"
          >
            <ul className="flex flex-col">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl px-4 py-3 text-[17px] font-medium text-ink hover:bg-ink/5">
                    {l.label}
                    <ArrowRight className="size-4 text-ink/50" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a href="#login" onClick={() => setOpen(false)} className="rounded-full border border-ink/15 px-5 py-3 text-center text-sm font-semibold text-ink">
                Log in
              </a>
              <a href="#signup" onClick={() => setOpen(false)} className="rounded-full border border-ink/15 px-5 py-3 text-center text-sm font-semibold text-ink">
                Sign up
              </a>
            </div>
            <a href="#workspace" onClick={() => setOpen(false)} className="btn-main mt-2 flex items-center justify-center gap-1.5 rounded-full px-5 py-3 text-sm font-semibold">
              Start Creating <ArrowRight className="size-4" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
