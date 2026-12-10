import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Atom,
  Clapperboard,
  CodeXml,
  FileText,
  FlaskConical,
  Image,
  LayoutTemplate,
  MousePointer2,
  Music,
  PenTool,
  Pipette,
  Ruler,
  SquarePen,
  Sigma,
  Spline,
  Sparkles,
  Square,
  Timer,
  Type,
  Microscope,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';
import { DISCIPLINES, type DisciplineId } from '../../lib/disciplines';
import { EASE } from '../../lib/motion';
import { GraphicCanvas } from './GraphicCanvas';
import { MotionCanvas, Timeline } from './MotionCanvas';
import { ScienceCanvas } from './ScienceCanvas';
import { WebCanvas } from './WebCanvas';

const TOOLS: Record<DisciplineId, { Icon: LucideIcon; name: string }[]> = {
  graphic: [
    { Icon: MousePointer2, name: 'Select' },
    { Icon: PenTool, name: 'Pen' },
    { Icon: Type, name: 'Type' },
    { Icon: Square, name: 'Shape' },
    { Icon: Image, name: 'Image' },
    { Icon: Pipette, name: 'Eyedropper' },
  ],
  motion: [
    { Icon: MousePointer2, name: 'Select' },
    { Icon: Clapperboard, name: 'Scenes' },
    { Icon: Spline, name: 'Motion path' },
    { Icon: Timer, name: 'Easing' },
    { Icon: Sparkles, name: 'Effects' },
    { Icon: Music, name: 'Audio' },
  ],
  science: [
    { Icon: MousePointer2, name: 'Select' },
    { Icon: Atom, name: 'Structures' },
    { Icon: FlaskConical, name: 'Lab assets' },
    { Icon: Microscope, name: 'Specimens' },
    { Icon: Sigma, name: 'Equations' },
    { Icon: Ruler, name: 'Scale bar' },
  ],
  web: [
    { Icon: MousePointer2, name: 'Select' },
    { Icon: LayoutTemplate, name: 'Sections' },
    { Icon: Type, name: 'Text' },
    { Icon: CodeXml, name: 'Embed code' },
    { Icon: Smartphone, name: 'Breakpoints' },
    { Icon: FileText, name: 'Docs' },
  ],
};

const COLLABORATORS = [
  { initials: 'LH', ring: '#CDAA7D' },
  { initials: 'AM', ring: '#4FA387' },
  { initials: 'YS', ring: '#C2557A' },
];

interface Props {
  discipline: DisciplineId;
  accent: string;
  generating: boolean;
  lastPrompt: string | null;
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
}

export function PreviewWindow({ discipline, accent, generating, lastPrompt, onPointerEnter, onPointerLeave }: Props) {
  const meta = DISCIPLINES.find((d) => d.id === discipline)!;
  const [tool, setTool] = useState(0);
  useEffect(() => setTool(0), [discipline]);

  return (
    <div
      id="preview-panel"
      role="tabpanel"
      aria-labelledby={`tab-${discipline}`}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="glass glass-lite glass-deep relative mx-auto flex h-[460px] w-full max-w-[1060px] flex-col overflow-hidden rounded-[22px] text-left sm:h-[540px] lg:h-[600px]"
    >
      {/* Title bar */}
      <div className="flex h-11 shrink-0 items-center gap-3 border-b border-gold/15 px-4">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-gold/80" />
          <span className="size-2.5 rounded-full bg-gold/40" />
          <span className="size-2.5 rounded-full bg-ivory/20" />
        </span>
        <div className="relative mx-auto h-5 min-w-0 flex-1 overflow-hidden text-center text-xs text-ivory/70">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={meta.doc}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="absolute inset-0 truncate leading-5"
            >
              <span className="text-ivory">{meta.doc}</span>
              <span className="hidden sm:inline"> — Khayalume Studio</span>
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden -space-x-1.5 sm:flex">
            {COLLABORATORS.map((c) => (
              <span
                key={c.initials}
                className="grid size-6 place-items-center rounded-full bg-velvet text-[9px] font-semibold text-ivory ring-[1.5px]"
                style={{ '--tw-ring-color': c.ring } as CSSProperties}
              >
                {c.initials}
              </span>
            ))}
          </div>
          <a
            href={`#workspace/new/${discipline}`}
            className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-[10px] font-medium text-gold ring-1 ring-gold/30 transition-colors hover:bg-gold/25"
          >
            <SquarePen className="size-3" /> Open in editor
          </a>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Tool rail */}
        <div className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-gold/15 py-3" role="toolbar" aria-label={`${meta.label} tools`}>
          <AnimatePresence mode="popLayout" initial={false}>
            {TOOLS[discipline].map(({ Icon, name }, i) => (
              <motion.button
                key={`${discipline}-${name}`}
                type="button"
                title={name}
                aria-label={name}
                aria-pressed={tool === i}
                onClick={() => setTool(i)}
                initial={{ opacity: 0, x: -10, filter: 'blur(4px)' }}
                animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 10, filter: 'blur(4px)' }}
                transition={{ duration: 0.4, ease: EASE, delay: i * 0.04 }}
                className={`relative grid size-8 place-items-center rounded-lg transition-colors ${
                  tool === i ? 'text-velvet' : 'text-ivory/55 hover:text-ivory'
                }`}
              >
                {tool === i && (
                  <motion.span layoutId="tool-active" className="absolute inset-0 rounded-lg bg-gold" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                )}
                <Icon className="relative size-4" strokeWidth={1.8} />
              </motion.button>
            ))}
          </AnimatePresence>
        </div>

        {/* Canvas + timeline */}
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="canvas-dots relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence initial={false}>
              <motion.div
                key={discipline}
                initial={{ opacity: 0, scale: 0.955 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.035 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="absolute inset-0"
              >
                {discipline === 'graphic' && <GraphicCanvas accent={accent} />}
                {discipline === 'motion' && <MotionCanvas accent={accent} />}
                {discipline === 'science' && <ScienceCanvas accent={accent} />}
                {discipline === 'web' && <WebCanvas accent={accent} />}
              </motion.div>
            </AnimatePresence>
            <AnimatePresence>{generating && <Composing label={meta.verb} />}</AnimatePresence>
          </div>

          <AnimatePresence initial={false}>
            {discipline === 'motion' && (
              <motion.div
                key="timeline"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 138, opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                className="shrink-0 overflow-hidden border-t border-gold/15 bg-abyss/40"
              >
                <Timeline accent={accent} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Inspector */}
        <aside className="hidden w-[232px] shrink-0 border-l border-gold/15 md:block" aria-label="Inspector">
          <div className="flex h-10 items-center justify-between border-b border-gold/10 px-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory/50">
            Inspector
            <span className="size-1.5 rounded-full" style={{ background: accent, boxShadow: `0 0 10px ${accent}` }} />
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={discipline}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="space-y-5 p-4"
            >
              <Inspector discipline={discipline} accent={accent} />
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>

      {/* Status bar */}
      <div className="flex h-7 shrink-0 items-center gap-4 border-t border-gold/15 px-4 text-[10px] text-ivory/50">
        <span className="flex items-center gap-1.5">
          <span className="size-1.5 rounded-full bg-[#4FA387] shadow-[0_0_8px_#4FA387]" /> Autosaved
        </span>
        <span className="hidden min-w-0 truncate sm:block">
          {lastPrompt ? (
            <>
              Composed from <span className="italic text-gold">“{lastPrompt}”</span>
            </>
          ) : (
            '3 collaborators in this file'
          )}
        </span>
        <span className="ml-auto font-mono">100%</span>
      </div>
    </div>
  );
}

function Composing({ label }: { label: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      className="absolute inset-0 z-10 grid place-items-center bg-abyss/75"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="spin-slow size-12 rounded-full bg-[conic-gradient(from_0deg,transparent,#CDAA7D,#FFF3E6,transparent_70%)] [mask:radial-gradient(circle,transparent_56%,#000_58%)]" />
        <p className="font-display text-2xl italic text-ivory">Composing your {label}…</p>
        <div className="shimmer relative h-[3px] w-48 overflow-hidden rounded-full bg-gold/20">
          <motion.span
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-gold-deep via-gold to-gold-light"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 1.5, ease: EASE }}
          />
        </div>
      </div>
    </motion.div>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold/80">{title}</p>
      <div className="space-y-1.5 text-[11px]">{children}</div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md bg-velvet/50 px-2.5 py-1.5 ring-1 ring-gold/10">
      <span className="text-ivory/50">{k}</span>
      <span className="truncate text-right text-ivory/90">{v}</span>
    </div>
  );
}

function Swatch({ hex }: { hex: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono">
      <span className="size-3 rounded-sm ring-1 ring-ivory/30" style={{ background: hex }} />
      {hex.toUpperCase()}
    </span>
  );
}

function Inspector({ discipline, accent }: { discipline: DisciplineId; accent: string }) {
  switch (discipline) {
    case 'graphic':
      return (
        <>
          <Group title="Typography">
            <Row k="Family" v={<span className="font-display italic">Cormorant</span>} />
            <Row k="Size / Leading" v="64 / 92%" />
            <div className="flex gap-1">
              {[AlignLeft, AlignCenter, AlignRight].map((I, i) => (
                <span key={i} className={`grid h-7 flex-1 place-items-center rounded-md ring-1 ring-gold/10 ${i === 1 ? 'bg-gold/20 text-gold' : 'bg-velvet/50 text-ivory/50'}`}>
                  <I className="size-3.5" />
                </span>
              ))}
            </div>
          </Group>
          <Group title="Fill">
            <Row k="Accent" v={<Swatch hex={accent} />} />
            <Row k="Finish" v="Gold foil · emboss" />
          </Group>
          <Group title="Export">
            <Row k="Print" v="A2 · CMYK · 300 dpi" />
          </Group>
        </>
      );
    case 'motion':
      return (
        <>
          <Group title="Easing">
            <div className="rounded-md bg-velvet/50 p-2 ring-1 ring-gold/10">
              <svg viewBox="0 0 180 80" className="h-16 w-full" aria-label="Ease-out curve">
                <path d="M10 72 H170 M10 72 V8" stroke="#FFF3E6" strokeOpacity="0.15" />
                <path d="M10 72 C45 8 68 8 170 8" fill="none" stroke={accent} strokeWidth="2" />
                <line x1="10" y1="72" x2="45" y2="8" stroke="#FFF3E6" strokeOpacity="0.35" strokeDasharray="2 3" />
                <circle cx="45" cy="8" r="3" fill="#FFF3E6" />
                <circle cx="68" cy="8" r="3" fill="#FFF3E6" />
              </svg>
              <p className="mt-1 font-mono text-[9px] text-ivory/50">cubic-bezier(.22, 1, .36, 1)</p>
            </div>
          </Group>
          <Group title="Orb · Transform">
            <Row k="Position" v="360, 190 ◆" />
            <Row k="Scale" v="100% ◆" />
            <Row k="Glow" v={<Swatch hex={accent} />} />
          </Group>
          <Group title="Render">
            <Row k="Format" v="4K · 60 fps" />
          </Group>
        </>
      );
    case 'science':
      return (
        <>
          <Group title="Structure">
            <Row k="Formula" v="C₈H₁₀N₄O₂" />
            <Row k="Molar mass" v="194.19 g/mol" />
            <Row k="Bonds" v={<Swatch hex={accent} />} />
          </Group>
          <Group title="Equation">
            <div className="rounded-md bg-velvet/50 px-3 py-3 text-center font-display text-lg italic text-ivory ring-1 ring-gold/10">
              ΔG = ΔH − TΔS
            </div>
          </Group>
          <Group title="Annotation">
            <Row k="Callouts" v="Serif · italic" />
            <Row k="Scale bar" v="1 Å" />
          </Group>
        </>
      );
    case 'web':
      return (
        <>
          <Group title="Outline">
            {[
              ['H1', 'Light, bottled.'],
              ['H2', 'The collection'],
              ['H2', 'Atelier notes'],
            ].map(([h, t]) => (
              <div key={t} className="flex items-center gap-2 px-1 text-ivory/80">
                <span className="rounded bg-gold/15 px-1 font-mono text-[9px] text-gold">{h}</span>
                {t}
              </div>
            ))}
          </Group>
          <Group title="Theme">
            <Row k="Accent" v={<Swatch hex={accent} />} />
            <Row k="Breakpoints" v="3 · fluid" />
          </Group>
          <Group title="Publish">
            <div className="flex flex-wrap gap-1">
              {['HTML', 'PDF', 'DOCX', 'Domain'].map((f) => (
                <span key={f} className="rounded-full bg-velvet/60 px-2 py-0.5 text-[10px] text-ivory/80 ring-1 ring-gold/20">
                  {f}
                </span>
              ))}
            </div>
          </Group>
        </>
      );
  }
}
