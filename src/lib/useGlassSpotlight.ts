import { useEffect } from 'react';

const REACH = 340; // px beyond a panel's edge at which its border starts to catch light

/**
 * Writes the pointer position, local to every `.glass` panel near it, into
 * `--sx` / `--sy`. The CSS turns those into a gold light running along the
 * panel's 1px border. All rects are read before any style is written, and the
 * work is batched to one pass per animation frame.
 */
export function useGlassSpotlight() {
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let x = -9999;
    let y = -9999;
    let raf = 0;
    let els: HTMLElement[] = [];
    let stamp = 0;

    const frame = (now: number) => {
      raf = 0;
      // The panel list changes rarely; re-query at most twice a second.
      if (now - stamp > 500) {
        els = Array.from(document.querySelectorAll<HTMLElement>('.glass'));
        stamp = now;
      }
      const rects = els.map((el) => el.getBoundingClientRect());
      els.forEach((el, i) => {
        const r = rects[i];
        const near =
          x > r.left - REACH && x < r.right + REACH && y > r.top - REACH && y < r.bottom + REACH;
        if (near) {
          el.style.setProperty('--sx', `${(x - r.left).toFixed(1)}px`);
          el.style.setProperty('--sy', `${(y - r.top).toFixed(1)}px`);
          el.dataset.lit = '';
        } else if (el.dataset.lit !== undefined) {
          el.style.removeProperty('--sx');
          el.style.removeProperty('--sy');
          delete el.dataset.lit;
        }
      });
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      schedule();
    };
    const onLeave = () => {
      x = -9999;
      y = -9999;
      schedule();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', schedule);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);
}
