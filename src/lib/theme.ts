import { useSyncExternalStore } from 'react';

/** The site comes in two colours: white (the default) and black. */
export type Theme = 'light' | 'dark';

const KEY = 'khayalume-theme';
const PAGE: Record<Theme, string> = { light: '#ffffff', dark: '#0a0a0a' };
const listeners = new Set<() => void>();

export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

/** Switch theme and remember the choice on this device. index.html applies it before first paint. */
export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAGE[theme]);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Private browsing: the choice lasts for this visit only.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

export const useTheme = () => useSyncExternalStore(subscribe, getTheme);
