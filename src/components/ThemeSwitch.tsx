import { setTheme, useTheme, type Theme } from '../lib/theme';

const OPTIONS: { id: Theme; label: string; swatch: string }[] = [
  { id: 'light', label: 'White', swatch: '#ffffff' },
  { id: 'dark', label: 'Black', swatch: '#0a0a0a' },
];

/** Two dots, white and black. `labels` writes the words next to them. */
export function ThemeSwitch({ labels = false, className = '' }: { labels?: boolean; className?: string }) {
  const theme = useTheme();
  return (
    <div role="group" aria-label="Colour of the site" className={`theme-switch shrink-0 ${className}`}>
      {OPTIONS.map((o) => (
        <button key={o.id} type="button" title={`${o.label} theme`} aria-pressed={theme === o.id} onClick={() => setTheme(o.id)} className={labels ? '!pr-3' : ''}>
          <span className="dot" style={{ background: o.swatch }} aria-hidden />
          {labels ? o.label : <span className="sr-only">{o.label}</span>}
        </button>
      ))}
    </div>
  );
}
