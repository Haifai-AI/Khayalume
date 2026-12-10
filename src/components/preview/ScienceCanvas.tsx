import { motion } from 'motion/react';
import { EASE } from '../../lib/motion';

/* Caffeine (1,3,7-trimethylpurine-2,6-dione), skeletal formula.
   Ring bond length is 60 units (≈ 1.4 Å), so 1 Å ≈ 43 units. */
const P = {
  C5: [252, 140],
  C6: [200, 110],
  N1: [148, 140],
  C2: [148, 200],
  N3: [200, 230],
  C4: [252, 200],
  N7: [309, 121.5],
  C8: [344, 170],
  N9: [309, 218.5],
  O6: [200, 64],
  O2: [108, 223],
  Me1: [108, 117],
  Me3: [200, 276],
  Me7: [323, 78],
} as const;
type Atom = keyof typeof P;

const SINGLE: [Atom, Atom][] = [
  ['C5', 'C6'],
  ['C6', 'N1'],
  ['N1', 'C2'],
  ['C2', 'N3'],
  ['N3', 'C4'],
  ['C5', 'N7'],
  ['N7', 'C8'],
  ['N9', 'C4'],
  ['C4', 'C5'],
  ['C8', 'N9'],
  ['N1', 'Me1'],
  ['N3', 'Me3'],
  ['N7', 'Me7'],
];

// Second strokes of the double bonds (C4=C5, C8=N9 inside the rings; both C=O drawn as parallel pairs).
const DOUBLE_EXTRA = [
  'M244 150 L244 190',
  'M335.7 169.5 L305.9 210.7',
  'M196 110 L196 64 M204 110 L204 64',
  'M146 196.5 L106 219.5 M150 203.5 L110 226.5',
];

const LABELS: { at: Atom; text: string }[] = [
  { at: 'N1', text: 'N' },
  { at: 'N3', text: 'N' },
  { at: 'N7', text: 'N' },
  { at: 'N9', text: 'N' },
  { at: 'O6', text: 'O' },
  { at: 'O2', text: 'O' },
];

const CALLOUTS = [
  { from: [210, 58], to: [262, 30], text: 'Carbonyl · C=O' },
  { from: [312, 170], to: [392, 138], text: 'Imidazole ring' },
  { from: [219, 280], to: [276, 300], text: 'N-methyl group' },
];

export function ScienceCanvas({ accent }: { accent: string }) {
  const d = (a: Atom, b: Atom) => `M${P[a][0]} ${P[a][1]} L${P[b][0]} ${P[b][1]}`;
  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-6">
      <svg viewBox="0 0 480 320" className="h-full w-full" role="img" aria-label="Annotated skeletal formula of caffeine">
        <rect x="6" y="6" width="468" height="308" rx="8" fill="#1A060D" fillOpacity="0.55" stroke="#CDAA7D" strokeOpacity="0.15" />
        {/* plate grid */}
        {Array.from({ length: 11 }).map((_, i) => (
          <line key={`v${i}`} x1={6 + i * 46.8} x2={6 + i * 46.8} y1="6" y2="314" stroke="#CDAA7D" strokeOpacity="0.05" />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <line key={`h${i}`} y1={6 + i * 51.3} y2={6 + i * 51.3} x1="6" x2="474" stroke="#CDAA7D" strokeOpacity="0.05" />
        ))}

        <g stroke={accent} strokeWidth="2.2" strokeLinecap="round" fill="none">
          {SINGLE.map(([a, b], i) => (
            <motion.path
              key={a + b}
              d={d(a, b)}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.55, ease: EASE, delay: 0.15 + i * 0.05 }}
            />
          ))}
          {DOUBLE_EXTRA.map((p, i) => (
            <motion.path
              key={p}
              d={p}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.85 + i * 0.06 }}
            />
          ))}
        </g>

        {LABELS.map(({ at, text }, i) => (
          <motion.g
            key={at}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.05 + i * 0.05, duration: 0.4 }}
          >
            <circle cx={P[at][0]} cy={P[at][1]} r="11" fill="#220811" stroke={accent} strokeOpacity="0.55" />
            <text x={P[at][0]} y={P[at][1] + 4.5} textAnchor="middle" fontSize="13" fill="#FFF3E6" fontFamily="Plus Jakarta Sans, sans-serif" fontWeight="600">
              {text}
            </text>
          </motion.g>
        ))}
        {(['Me1', 'Me3', 'Me7'] as const).map((m) => (
          <g key={m}>
            <rect x={P[m][0] - 15} y={P[m][1] - 9} width="30" height="18" rx="4" fill="#220811" />
            <text x={P[m][0]} y={P[m][1] + 4.5} textAnchor="middle" fontSize="12" fill="#FFF3E6" fillOpacity="0.9" fontFamily="Plus Jakarta Sans, sans-serif">
              CH₃
            </text>
          </g>
        ))}

        {CALLOUTS.map((c, i) => (
          <motion.g
            key={c.text}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.35 + i * 0.12, duration: 0.6, ease: EASE }}
          >
            <path d={`M${c.from[0]} ${c.from[1]} L${c.to[0]} ${c.to[1]} h12`} fill="none" stroke="#FFF3E6" strokeOpacity="0.45" strokeWidth="0.8" />
            <circle cx={c.from[0]} cy={c.from[1]} r="2" fill="#FFF3E6" />
            <text x={c.to[0] + 16} y={c.to[1] + 3.5} fontSize="11" fill="#FFF3E6" fillOpacity="0.85" fontStyle="italic" fontFamily="Cormorant Garamond, serif">
              {c.text}
            </text>
          </motion.g>
        ))}

        <text x="22" y="34" fontSize="14" fill={accent} fontFamily="Cormorant Garamond, serif" fontWeight="600">
          C₈H₁₀N₄O₂
        </text>
        <text x="22" y="298" fontSize="12" fill="#FFF3E6" fillOpacity="0.7" fontStyle="italic" fontFamily="Cormorant Garamond, serif">
          Fig. 2 — Caffeine
        </text>
        {/* scale bar: 1 Å */}
        <g transform="translate(400 296)">
          <line x1="0" x2="43" y1="0" y2="0" stroke="#FFF3E6" strokeOpacity="0.7" />
          <line x1="0" x2="0" y1="-3" y2="3" stroke="#FFF3E6" strokeOpacity="0.7" />
          <line x1="43" x2="43" y1="-3" y2="3" stroke="#FFF3E6" strokeOpacity="0.7" />
          <text x="21.5" y="-7" textAnchor="middle" fontSize="9" fill="#FFF3E6" fillOpacity="0.7" fontFamily="Plus Jakarta Sans, sans-serif">
            1 Å
          </text>
        </g>
      </svg>
    </div>
  );
}
