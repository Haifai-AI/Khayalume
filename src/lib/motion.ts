import type { Variants } from 'motion/react';

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Blur-to-sharp rise used for every scroll reveal. */
export const rise: Variants = {
  hidden: { opacity: 0, y: 36, filter: 'blur(14px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 1.05, ease: EASE },
    // A lingering `filter` on an ancestor stops descendant `backdrop-filter` from seeing the page.
    transitionEnd: { filter: 'none' },
  },
};

export const stagger = (gap = 0.09, delay = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
});

export const inView = { once: true, amount: 0.25 } as const;
