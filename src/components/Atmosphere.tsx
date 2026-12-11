/** The page colour, fixed behind everything. The site is plain paper: no glows, no grain. */
export function Backdrop() {
  return <div aria-hidden className="pointer-events-none fixed inset-0 z-0 bg-paper" />;
}

export function LogoMark({ className = '', label = 'Khayalume — خَيَالُوم' }: { className?: string; label?: string }) {
  const cls = `logo-mark inline-block shrink-0 ${className}`;
  return label ? <span role="img" aria-label={label} className={cls} /> : <span aria-hidden className={cls} />;
}

/** "Soon" on anything that is planned but not built; "Live" on what works today. */
export function Status({ live = false, className = '' }: { live?: boolean; className?: string }) {
  return (
    <span className={`soon ${className}`} data-live={live ? '' : undefined}>
      {live ? 'Live' : 'Soon'}
    </span>
  );
}
