import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { LogoMark } from './Atmosphere';
import { EASE } from '../lib/motion';

const LINKS = [
  { label: 'Studio', href: '#studio' },
  { label: 'Disciplines', href: '#disciplines' },
  { label: 'AI Engine', href: '#ai-engine' },
  { label: 'Marketplace', href: '#marketplace' },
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
      initial={{ y: -28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}
      className="fixed inset-x-0 top-4 z-50 flex justify-center px-3 sm:top-5"
    >
      <div className="relative w-full max-w-[920px]">
        <nav
          aria-label="Primary"
          className={`glass flex items-center gap-2 rounded-full py-1.5 pl-2.5 pr-1.5 transition-colors duration-500 ${
            scrolled ? 'glass-deep' : ''
          }`}
        >
          <a href="#top" className="group flex items-center gap-2.5 rounded-full pr-2" aria-label="Khayalume home">
            <span className="grid size-10 place-items-center rounded-full bg-velvet/60 ring-1 ring-gold/25">
              <LogoMark className="h-[30px] w-[26px] transition-transform duration-700 group-hover:scale-110" />
            </span>
            <span className="font-display text-[1.35rem] font-medium leading-none tracking-[0.01em] text-ivory">
              Khayalume
            </span>
          </a>

          <ul className="mx-auto hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="group relative block rounded-full px-4 py-2 text-[13px] font-medium tracking-wide text-ivory/75 transition-colors duration-300 hover:text-ivory"
                >
                  {l.label}
                  <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-gradient-to-r from-gold/0 via-gold to-gold/0 transition-transform duration-500 ease-[var(--ease-atelier)] group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>

          <a
            href="#workspace"
            className="btn-gold shimmer ml-auto hidden items-center gap-1.5 rounded-full px-5 py-2.5 text-[13px] font-semibold tracking-wide sm:inline-flex md:ml-0"
          >
            Enter Workspace
            <ArrowUpRight className="size-4" strokeWidth={2.2} />
          </a>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="ml-auto grid size-10 place-items-center rounded-full text-ivory/85 ring-1 ring-gold/25 sm:ml-1 md:hidden"
          >
            {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
          {/* Reading progress: a gold hairline along the base of the pill. */}
          <span aria-hidden className="pointer-events-none absolute inset-x-8 bottom-0 h-px overflow-hidden">
            <motion.span
              style={{ scaleX: progress }}
              className="block h-full origin-left bg-gradient-to-r from-gold/0 via-gold to-gold-light"
            />
          </span>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="glass glass-deep absolute inset-x-0 top-[calc(100%+10px)] rounded-3xl p-3 md:hidden"
            >
              <ul className="flex flex-col">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-2xl px-4 py-3 font-display text-xl text-ivory/90 hover:bg-wine/30"
                    >
                      {l.label}
                      <ArrowUpRight className="size-4 text-gold" />
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href="#workspace"
                onClick={() => setOpen(false)}
                className="btn-gold shimmer mt-2 flex items-center justify-center gap-1.5 rounded-2xl px-5 py-3 text-sm font-semibold sm:hidden"
              >
                Enter Workspace <ArrowUpRight className="size-4" />
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
