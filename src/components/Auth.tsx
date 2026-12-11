import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Info } from 'lucide-react';
import { Backdrop, LogoMark } from './Atmosphere';
import { ThemeSwitch } from './ThemeSwitch';
import { CATALOG } from '../lib/catalog';
import { EASE } from '../lib/motion';
import { templateImage } from '../lib/templateImages';

export type AuthMode = 'login' | 'signup';

/**
 * Log in and sign up.
 *
 * There is no account service behind these pages yet. The forms check what is
 * typed and then say so plainly; nothing is sent anywhere or stored. When a
 * service exists, `submit` below is the one place that has to call it.
 */
const COPY: Record<AuthMode, { title: string; lead: string; button: string; swap: string; swapLink: string; swapTo: AuthMode }> = {
  login: {
    title: 'Log in',
    lead: 'Good to see you again.',
    button: 'Log in',
    swap: 'No account yet?',
    swapLink: 'Sign up',
    swapTo: 'signup',
  },
  signup: {
    title: 'Sign up',
    lead: 'The plan is one account, with your designs on every device you own.',
    button: 'Create account',
    swap: 'Already signed up?',
    swapLink: 'Log in',
    swapTo: 'login',
  },
};

const SHEETS: { id: string; x: number; y: number; w: number; turn: number }[] = [
  { id: 'atelier-poster', x: 30, y: 40, w: 38, turn: -6 },
  { id: 'insta-quote', x: 70, y: 30, w: 36, turn: 5 },
  { id: 'business-card', x: 64, y: 74, w: 44, turn: -3 },
  { id: 'thank-you', x: 26, y: 80, w: 32, turn: 7 },
];

type Errors = Partial<Record<'name' | 'email' | 'password', string>>;

function check(mode: AuthMode, name: string, email: string, password: string): Errors {
  const errors: Errors = {};
  if (mode === 'signup' && !name.trim()) errors.name = 'Tell us what to call you.';
  if (!email.trim()) errors.email = 'Type your email address.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = 'That does not look like an email address.';
  if (!password) errors.password = 'Type a password.';
  else if (mode === 'signup' && password.length < 8) errors.password = 'Use at least 8 characters.';
  return errors;
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: (ids: { id: string; describedBy?: string }) => ReactNode }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-ink/80">
        {label}
      </label>
      {children({ id, describedBy: note ? `${id}-note` : undefined })}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-[13px] ${error ? 'text-warn' : 'text-ink/60'}`}>
          {note}
        </p>
      )}
    </div>
  );
}

export function Auth({ mode }: { mode: AuthMode }) {
  const copy = COPY[mode];
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [answer, setAnswer] = useState<string | null>(null);

  // Moving between the two pages keeps what was typed but clears the messages.
  useEffect(() => {
    setErrors({});
    setAnswer(null);
    window.scrollTo(0, 0);
    document.title = `${copy.title} · Khayalume`;
    return () => {
      document.title = 'Khayalume · خَيَالُوم · Create everything, in one workspace';
    };
  }, [mode, copy.title]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = check(mode, name, email, password);
    setErrors(found);
    if (Object.keys(found).length) {
      setAnswer(null);
      return;
    }
    // No account service yet: say so, and keep nothing.
    setPassword('');
    setAnswer(
      mode === 'signup'
        ? 'Everything you typed is fine, but accounts are not open yet, so no account was made. Nothing you typed was sent or kept.'
        : 'Accounts are not open yet, so there is nothing to log in to. Nothing you typed was sent or kept.',
    );
  };

  return (
    <div className="relative min-h-screen">
      <Backdrop />
      <header className="relative z-10 mx-auto flex max-w-[1180px] items-center gap-3 px-4 pt-4 sm:pt-6">
        <a href="#top" className="flex items-center gap-2.5 rounded-full pr-2" aria-label="Khayalume, back to the homepage">
          <span className="grid size-10 place-items-center rounded-full bg-ink/5 ring-1 ring-ink/10">
            <LogoMark className="h-[30px] w-[26px]" label="" />
          </span>
          <span className="font-display text-[1.35rem] font-medium leading-none text-ink">Khayalume</span>
        </a>
        <ThemeSwitch className="ml-auto" />
        <a href="#top" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium text-ink/75 transition-colors hover:bg-ink/[0.06] hover:text-ink sm:inline-flex">
          <ArrowLeft className="size-4" /> Homepage
        </a>
      </header>

      <main className="relative z-10 mx-auto grid max-w-[1180px] items-center gap-12 px-4 pb-16 pt-10 sm:pt-14 lg:min-h-[calc(100vh-88px)] lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-20 lg:pt-6">
        <motion.div key={mode} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="mx-auto w-full max-w-[440px]">
          <h1 className="font-display text-[clamp(2.8rem,8vw,3.8rem)] font-medium leading-none tracking-[-0.02em] text-ink">{copy.title}</h1>
          <p className="mt-3 text-[17px] leading-relaxed text-ink/70">{copy.lead}</p>

          <p className="mt-6 flex gap-3 rounded-2xl border border-ink/15 bg-ink/[0.04] p-4 text-[14px] leading-relaxed text-ink/80">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              <strong className="font-semibold text-ink">Accounts are not open yet.</strong> This page is here for the day they are. Until then the editor needs no account and saves your work on your own device.
            </span>
          </p>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            {mode === 'signup' && (
              <Field label="Your name" error={errors.name}>
                {({ id, describedBy }) => (
                  <input id={id} className="field" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={describedBy} />
                )}
              </Field>
            )}
            <Field label="Email" error={errors.email}>
              {({ id, describedBy }) => (
                <input id={id} className="field" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} aria-describedby={describedBy} />
              )}
            </Field>
            <Field label="Password" error={errors.password} hint={mode === 'signup' ? 'At least 8 characters.' : undefined}>
              {({ id, describedBy }) => (
                <div className="relative">
                  <input
                    id={id}
                    className="field !pr-12"
                    type={show ? 'text' : 'password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={!!errors.password}
                    aria-describedby={describedBy}
                  />
                  <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'} aria-pressed={show} className="absolute right-1 top-1 grid size-10 place-items-center rounded-lg text-ink/60 hover:text-ink">
                    {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                  </button>
                </div>
              )}
            </Field>

            <button type="submit" className="btn-main flex h-12 w-full items-center justify-center gap-2 rounded-full text-[15px] font-semibold">
              {copy.button} <ArrowRight className="size-4" strokeWidth={2.2} />
            </button>
          </form>

          <div role="status" aria-live="polite">
            {answer && (
              <div className="mt-4 rounded-2xl border border-ink/20 p-4 text-[14px] leading-relaxed text-ink/85">
                <p>{answer}</p>
                <a href="#workspace" className="mt-2 inline-flex items-center gap-1.5 font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
                  Open the editor without one <ArrowRight className="size-4" />
                </a>
              </div>
            )}
          </div>

          <p className="mt-7 text-[15px] text-ink/70">
            {copy.swap}{' '}
            <a href={`#${copy.swapTo}`} className="font-semibold text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
              {copy.swapLink}
            </a>
          </p>
        </motion.div>

        {/* A few templates, so the page is not only a form. Hidden on small screens. */}
        <div className="hidden lg:block">
          <div className="light-table relative aspect-[10/9] w-full rounded-[32px]">
            {SHEETS.map((s, i) => {
              const t = CATALOG.find((c) => c.id === s.id);
              if (!t) return null;
              return (
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0, y: 30, rotate: s.turn * 2 }}
                  animate={{ opacity: 1, y: 0, rotate: s.turn }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.08 }}
                  className="sheet absolute"
                  style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, zIndex: i + 1, translateX: '-50%', translateY: '-50%' }}
                >
                  <img src={templateImage(s.id)} alt="" width={560} height={Math.round((560 * t.h) / t.w)} className="block h-auto w-full" draggable={false} />
                </motion.div>
              );
            })}
          </div>
          <p className="mt-4 text-center text-[13px] text-ink/60">Thirty templates, and none of them needs an account.</p>
        </div>
      </main>
    </div>
  );
}
