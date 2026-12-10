import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Eraser, Shuffle } from 'lucide-react';
import { COUNTS } from '../lib/catalog';
import { defaults, forge } from '../lib/forge';
import { MOODS } from '../lib/moods';
import { inView, rise, stagger } from '../lib/motion';

// ───────────────────────── Pattern Forge ─────────────────────────
const PICKS = ['guilloche', 'rosette', 'lattice', 'ridge', 'mandala', 'spiro'];

function ForgeDemo() {
  const [id, setId] = useState(PICKS[0]);
  const def = forge(id);
  const [values, setValues] = useState(() => defaults(def));
  const [seed, setSeed] = useState(12);
  const d = useMemo(() => def.build(values, seed), [def, values, seed]);
  const pick = (next: string) => {
    setId(next);
    setValues(defaults(forge(next)));
  };
  return (
    <div>
      <div className="grid place-items-center rounded-2xl bg-[#F6EFE3] p-4">
        <svg viewBox="-4 -4 208 208" className="aspect-square w-full max-w-[340px]" role="img" aria-label={`${def.name}, drawn from the sliders below`}>
          {def.paint === 'fill' ? <path d={d} fill="#641C34" /> : <path d={d} fill="none" stroke="#641C34" strokeWidth={1.3} strokeLinejoin="round" strokeLinecap="round" />}
        </svg>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {PICKS.map((p) => (
          <button key={p} type="button" aria-pressed={p === id} onClick={() => pick(p)} className="chip">
            {forge(p).name}
          </button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        {def.params.slice(0, 3).map((p) => (
          <label key={p.key} className="block">
            <span className="mb-1.5 flex justify-between text-[13px] text-ivory/70">
              {p.label}
              <span className="font-mono text-[12px] text-gold-light">{Math.round(values[p.key] * 100) / 100}</span>
            </span>
            <input type="range" className="home-range" min={p.min} max={p.max} step={p.step ?? 1} value={values[p.key]} onChange={(e) => setValues((v) => ({ ...v, [p.key]: +e.target.value }))} />
          </label>
        ))}
        {def.seeded && (
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="chip inline-flex items-center gap-2">
            <Shuffle className="size-3.5" /> Shuffle
          </button>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── Mirror drawing ─────────────────────────
type Stroke = { x: number; y: number }[];

/** One stroke, repeated round the centre and reflected, exactly as the editor's brush does it. */
function paintStroke(ctx: CanvasRenderingContext2D, pts: Stroke, folds: number, size: number) {
  if (pts.length < 2) return;
  const c = size / 2;
  for (let k = 0; k < folds; k++) {
    for (const flip of [1, -1]) {
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate((k / folds) * Math.PI * 2);
      ctx.scale(flip, 1);
      ctx.beginPath();
      ctx.moveTo(pts[0].x - c, pts[0].y - c);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x - c, pts[i].y - c);
      ctx.stroke();
      ctx.restore();
    }
  }
}

const SIZE = 600;
/** Something on the page before the first touch, so the idea is obvious. */
const STARTER: Stroke[] = [
  Array.from({ length: 40 }, (_, i) => {
    const t = i / 39;
    return { x: 300 + 30 + t * 210, y: 300 - 16 - Math.sin(t * Math.PI) * 74 };
  }),
  Array.from({ length: 24 }, (_, i) => {
    const t = i / 23;
    return { x: 300 + 96 + Math.cos(t * Math.PI * 2) * 26, y: 300 - 150 + Math.sin(t * Math.PI * 2) * 26 };
  }),
];

function MirrorDemo() {
  const ref = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Stroke[]>(STARTER);
  const live = useRef<Stroke | null>(null);
  const [folds, setFolds] = useState(8);
  const [drawn, setDrawn] = useState(false);

  const repaint = (n = folds) => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#641C34';
    for (const s of strokes.current) paintStroke(ctx, s, n, SIZE);
    if (live.current) paintStroke(ctx, live.current, n, SIZE);
  };
  useEffect(() => repaint(folds));

  const at = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!drawn) {
      strokes.current = [];
      setDrawn(true);
    }
    live.current = [at(e)];
    repaint();
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!live.current) return;
    live.current.push(at(e));
    repaint();
  };
  const up = () => {
    if (!live.current) return;
    strokes.current = [...strokes.current, live.current];
    live.current = null;
    repaint();
  };

  return (
    <div>
      <div className="relative grid place-items-center rounded-2xl bg-[#F6EFE3] p-4">
        <canvas
          ref={ref}
          width={SIZE}
          height={SIZE}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          className="aspect-square w-full max-w-[340px] cursor-crosshair touch-none rounded-xl"
          role="img"
          aria-label="A drawing surface. Each stroke is repeated around the centre."
        />
        {!drawn && <p className="pointer-events-none absolute bottom-6 rounded-full bg-[#2B0A16]/85 px-3 py-1 text-[12px] text-ivory/90">Draw here with a finger or the mouse</p>}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[13px] text-ivory/60">Repeats</span>
        {[4, 6, 8, 12, 16].map((n) => (
          <button key={n} type="button" aria-pressed={n === folds} onClick={() => setFolds(n)} className="chip !px-3">
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            strokes.current = [];
            setDrawn(true);
            repaint();
          }}
          className="chip ml-auto inline-flex items-center gap-2"
        >
          <Eraser className="size-3.5" /> Clear
        </button>
      </div>
    </div>
  );
}

// ───────────────────────── Recolour ─────────────────────────
const MOOD_PICKS = ['Riso club', 'Velvet & gold', 'Sea glass', 'Terracotta', 'Lapis & saffron', 'Newsprint'];

function MoodDemo() {
  const [name, setName] = useState(MOOD_PICKS[0]);
  const [ink, deep, mid, bright, paper] = MOODS.find((m) => m.name === name)!.colors;
  const ease = { transition: 'fill 0.5s, stroke 0.5s' };
  return (
    <div>
      <div className="grid place-items-center rounded-2xl bg-[#F6EFE3] p-4">
        <svg viewBox="0 0 300 300" className="aspect-square w-full max-w-[340px] rounded-xl" role="img" aria-label={`A small poster in the ${name} palette`}>
          <rect width="300" height="300" fill={paper} style={ease} />
          <circle cx="112" cy="112" r="78" fill={mid} style={ease} />
          <path d="M150 60h100a100 100 0 0 1-100 100z" fill={deep} style={{ ...ease, mixBlendMode: 'multiply' }} />
          <path d="M40 150h66a45 45 0 0 1 0 90H40z" fill={bright} style={{ ...ease, mixBlendMode: 'multiply' }} />
          <text x="40" y="232" fontFamily="'Cormorant Garamond', serif" fontWeight="600" fontSize="56" fill={ink} style={ease}>
            Open
          </text>
          <text x="40" y="276" fontFamily="'Cormorant Garamond', serif" fontWeight="600" fontSize="56" fill={ink} style={ease}>
            Studio
          </text>
          <line x1="196" y1="262" x2="262" y2="262" stroke={ink} strokeWidth="2" style={ease} />
          <text x="262" y="254" textAnchor="end" fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight="700" fontSize="11" fill={ink} style={ease}>
            Sat 6 June
          </text>
        </svg>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {MOOD_PICKS.map((m) => {
          const colors = MOODS.find((x) => x.name === m)!.colors;
          return (
            <button key={m} type="button" aria-pressed={m === name} onClick={() => setName(m)} className="chip inline-flex items-center gap-2 !pl-2">
              <span className="flex overflow-hidden rounded-full ring-1 ring-black/20" aria-hidden>
                {colors.map((c) => (
                  <span key={c} className="block h-4 w-2" style={{ background: c }} />
                ))}
              </span>
              {m}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ───────────────────────── Batch pages ─────────────────────────
function BatchDemo() {
  const [text, setText] = useState('Amal, Bilal, Chen, Dalia');
  const names = text
    .split(/[,\n]/)
    .map((n) => n.trim())
    .filter(Boolean)
    .slice(0, 6);
  return (
    <div>
      <div className="rounded-2xl bg-[#F6EFE3] p-4">
        <div className="grid min-h-[230px] grid-cols-2 content-center gap-3 sm:grid-cols-3">
          {names.length === 0 && <p className="col-span-full text-center text-sm text-[#641C34]/70">Type a name below.</p>}
          {names.map((n, i) => (
            <div key={`${n}-${i}`} className="rounded-lg bg-[#2B0A16] px-3 pb-3 pt-2.5 text-center shadow-[0_8px_16px_-8px_rgba(26,6,13,0.7)]">
              <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#CDAA7D]">Admit one</p>
              <p className="mt-1.5 truncate font-display text-[22px] font-semibold leading-tight text-[#FFF3E6]">{n}</p>
              <p className="mt-1 border-t border-[#CDAA7D]/40 pt-1 font-mono text-[9px] text-[#CDAA7D]">Seat {String.fromCharCode(65 + (i % 6))}{i + 11}</p>
            </div>
          ))}
        </div>
      </div>
      <label className="mt-4 block">
        <span className="mb-1.5 block text-[13px] text-ivory/70">Names, separated by commas</span>
        <input value={text} onChange={(e) => setText(e.target.value)} className="h-11 w-full rounded-xl border border-gold/25 bg-abyss/60 px-3.5 text-[16px] text-ivory outline-none focus:border-gold" />
      </label>
    </div>
  );
}

// ───────────────────────── Section ─────────────────────────
function Tool({ title, children, demo, flip }: { title: string; children: ReactNode; demo: ReactNode; flip?: boolean }) {
  return (
    <motion.article variants={rise} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
      <div className={flip ? 'md:order-2' : ''}>
        <h3 className="font-display text-[clamp(1.9rem,3.4vw,2.7rem)] font-medium leading-[1.05] text-ivory">{title}</h3>
        <div className="mt-4 max-w-[460px] space-y-3 text-[16px] leading-[1.65] text-ivory/70">{children}</div>
      </div>
      <div className="glass glass-lite rounded-[28px] p-4 sm:p-5">{demo}</div>
    </motion.article>
  );
}

const REST: [string, string][] = [
  ['Text on a curve', 'One slider bends a line into an arch or a smile. It stays editable text.'],
  ['Blend modes', 'Multiply, screen, overlay and twelve more, per object.'],
  ['Crop and cut-outs', `Trim a photo from any edge, or cut it to one of twenty shapes: an arch, a khatam star, a blob.`],
  [`${COUNTS.shapes} shapes, ${COUNTS.ornaments} ornaments`, 'Drawn for this editor: ogee arches, seals, tickets, hand-drawn marks, corner pieces.'],
  [`${COUNTS.icons} icons, ${COUNTS.fonts} typefaces`, 'Including four Arabic faces, with right-to-left text that behaves.'],
  ['Transparent pages', 'Switch the page colour off and export a PNG or WebP with nothing behind your work.'],
  ['Export what you need', 'PNG, JPG, WebP, PDF or SVG, at up to four times the size. The whole page, every page, or only the selection.'],
  ['Exact numbers', 'Type a position, a size or an angle. Line objects up, or space them evenly.'],
  ['Guides', 'Thirds, columns, a grid or margins laid over the page while you work.'],
  ['Find anything', 'Press / and type “hexagon”, “transparent” or “menu”. It is quicker than hunting through panels.'],
];

export function Tools() {
  return (
    <section id="tools" className="relative px-4 py-20 sm:py-28">
      <div className="mx-auto max-w-[1180px]">
        <motion.header variants={stagger(0.1)} initial="hidden" whileInView="show" viewport={inView} className="max-w-[680px]">
          <motion.h2 variants={rise} className="text-balance font-display text-[clamp(2.4rem,5vw,4rem)] font-medium leading-[1] tracking-[-0.015em] text-ivory">
            Four tools the others <span className="gold-text italic">leave out.</span>
          </motion.h2>
          <motion.p variants={rise} className="mt-5 text-[17px] leading-[1.65] text-ivory/70">
            Most online editors are a template library with a text box. That part is here too. These four are the reason to try this one. Each of them is running on this page, so have a go.
          </motion.p>
        </motion.header>

        <motion.div variants={stagger(0.12)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.08 }} className="mt-16 space-y-20 sm:space-y-28">
          <Tool title="Pattern Forge" demo={<ForgeDemo />}>
            <p>Rosettes, guilloche, lattices and ridgelines, drawn from a handful of numbers. Move a slider and the shape redraws itself.</p>
            <p>There are {COUNTS.generators} generators. None of it is clip art that everyone else has already downloaded, and a shape you placed last week still has its sliders.</p>
          </Tool>
          <Tool title="Mirror drawing" demo={<MirrorDemo />} flip>
            <p>Draw one stroke and it comes back six, eight or sixteen times around the centre, reflected.</p>
            <p>It is the fastest way we know to a tile, a seal or a snowflake, and it is oddly hard to stop.</p>
          </Tool>
          <Tool title="Recolour the lot" demo={<MoodDemo />}>
            <p>Choose five colours and the whole page follows: shapes, type, gradients and the background, darkest to lightest.</p>
            <p>Changed your mind about one colour? Swap it everywhere in a single step, or pick a new one straight off the page with the eyedropper.</p>
          </Tool>
          <Tool title="One design, a page per person" demo={<BatchDemo />} flip>
            <p>
              Write <code className="rounded bg-ivory/10 px-1.5 py-0.5 font-mono text-[0.85em] text-gold-light">{'{name}'}</code> on a certificate, a ticket or a place card. Paste a list from a spreadsheet. You get a finished page for every row.
            </p>
            <p>Forty name badges take about as long as one.</p>
          </Tool>
        </motion.div>

        <motion.div variants={stagger(0.04)} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.1 }} className="mt-24 border-t border-gold/15 pt-12 sm:mt-32">
          <motion.h3 variants={rise} className="font-display text-[clamp(1.8rem,3vw,2.4rem)] font-medium text-ivory">
            And the ordinary things, done properly
          </motion.h3>
          <dl className="mt-8 grid gap-x-12 gap-y-7 sm:grid-cols-2">
            {REST.map(([term, detail]) => (
              <motion.div key={term} variants={rise}>
                <dt className="text-[16px] font-semibold text-ivory">{term}</dt>
                <dd className="mt-1 text-[15px] leading-[1.6] text-ivory/60">{detail}</dd>
              </motion.div>
            ))}
          </dl>
          <motion.a variants={rise} href="#workspace" className="mt-10 inline-flex items-center gap-2 text-[15px] font-semibold text-gold-light underline decoration-gold/40 underline-offset-[6px] hover:decoration-gold">
            Try them on a blank page <ArrowRight className="size-4" />
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
}
