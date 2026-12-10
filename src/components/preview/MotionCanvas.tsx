import { useReducedMotion } from 'motion/react';

const PATH = 'M70 270 C 170 90, 300 80, 360 190 S 540 300, 590 110';

export function MotionCanvas({ accent }: { accent: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-6">
      <svg
        viewBox="0 0 640 360"
        preserveAspectRatio="xMidYMid meet"
        className="h-full w-full drop-shadow-[0_24px_50px_rgba(0,0,0,0.6)]"
        aria-label="Motion scene with a glowing orb travelling along a curved path"
        role="img"
      >
        <defs>
          <linearGradient id="mv-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2B0A16" />
            <stop offset="100%" stopColor="#120308" />
          </linearGradient>
          <radialGradient id="mv-orb">
            <stop offset="0%" stopColor="#FFF3E6" />
            <stop offset="35%" stopColor={accent} />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <clipPath id="mv-clip">
            <rect width="640" height="360" rx="6" />
          </clipPath>
        </defs>
        <g clipPath="url(#mv-clip)">
          <rect width="640" height="360" fill="url(#mv-bg)" />
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1="0" x2="640" y1={210 + i * i * 2.4} y2={210 + i * i * 2.4} stroke={accent} strokeOpacity={0.05 + i * 0.012} />
          ))}
          {/* Safe-area guides */}
          <rect x="32" y="18" width="576" height="324" fill="none" stroke="#FFF3E6" strokeOpacity="0.08" strokeDasharray="3 5" />
          {/* Motion path + onion skin */}
          <path d={PATH} fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="2 6" />
          {[
            [70, 270],
            [196, 140],
            [300, 116],
            [360, 190],
            [462, 254],
            [590, 110],
          ].map(([cx, cy], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r="11" fill={accent} fillOpacity="0.08" stroke={accent} strokeOpacity="0.3" />
              <rect x={cx - 3} y={cy - 3} width="6" height="6" transform={`rotate(45 ${cx} ${cy})`} fill={accent} />
            </g>
          ))}
          <g>
            <circle r="34" fill="url(#mv-orb)" opacity="0.9" cx={reduce ? 360 : 0} cy={reduce ? 190 : 0}>
              {!reduce && <animateMotion dur="6s" repeatCount="indefinite" path={PATH} keySplines="0.22 1 0.36 1" calcMode="spline" keyPoints="0;1" keyTimes="0;1" />}
            </circle>
          </g>
          <text x="40" y="44" fill="#FFF3E6" fillOpacity="0.55" fontSize="10" letterSpacing="3" fontFamily="Plus Jakarta Sans, sans-serif">
            SCENE 03 · LUMIÈRE
          </text>
          <text x="600" y="44" textAnchor="end" fill={accent} fontSize="10" letterSpacing="1.5" fontFamily="ui-monospace, monospace">
            00:00:04:12
          </text>
          <text x="320" y="326" textAnchor="middle" fill="#FFF3E6" fontSize="30" fontStyle="italic" fontFamily="Cormorant Garamond, serif">
            Light, in motion.
          </text>
        </g>
      </svg>
    </div>
  );
}

const TRACKS = [
  { name: 'Title', from: 8, to: 92, keys: [8, 30, 62, 92] },
  { name: 'Orb', from: 0, to: 100, keys: [0, 20, 37, 47, 63, 82, 100] },
  { name: 'Camera', from: 12, to: 74, keys: [12, 44, 74] },
];

export function Timeline({ accent }: { accent: string }) {
  return (
    <div className="relative flex h-full flex-col gap-1.5 px-3 pb-2.5 pt-2 text-[10px] text-ivory/60">
      <div className="flex items-end pl-[72px] font-mono text-[9px] text-ivory/40">
        {['00:00', '00:01', '00:02', '00:03', '00:04', '00:05', '00:06'].map((t, i) => (
          <span key={t} className={i === 6 ? 'ml-auto' : 'flex-1'}>
            {t}
          </span>
        ))}
      </div>
      {TRACKS.map((t) => (
        <div key={t.name} className="flex items-center gap-2">
          <span className="w-16 shrink-0 truncate">{t.name}</span>
          <div className="relative h-5 flex-1 rounded-[3px] bg-velvet/60 ring-1 ring-gold/10">
            <span
              className="absolute inset-y-0.5 rounded-[2px]"
              style={{ left: `${t.from}%`, right: `${100 - t.to}%`, background: `color-mix(in oklab, ${accent} 26%, transparent)` }}
            />
            {t.keys.map((k) => (
              <span
                key={k}
                className="absolute top-1/2 size-[7px] -translate-x-1/2 -translate-y-1/2 rotate-45 ring-1 ring-velvet"
                style={{ left: `${k}%`, background: accent }}
              />
            ))}
          </div>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <span className="w-16 shrink-0 truncate">Score.wav</span>
        <div className="flex h-5 flex-1 items-center gap-[2px] overflow-hidden rounded-[3px] bg-velvet/60 px-1 ring-1 ring-gold/10">
          {Array.from({ length: 220 }).map((_, i) => (
            <span
              key={i}
              className="w-[2px] shrink-0 rounded-full bg-ivory/35"
              style={{ height: `${18 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 70}%` }}
            />
          ))}
        </div>
      </div>
      {/* Playhead */}
      <div aria-hidden className="pointer-events-none absolute bottom-1.5 left-[84px] right-3 top-1">
        <div className="playhead-track h-full w-full">
          <div className="relative h-full w-px bg-ivory/90 shadow-[0_0_8px_rgba(255,243,230,0.8)]">
            <span className="absolute -left-[4px] -top-[2px] size-[9px] rotate-45 rounded-[1px] bg-ivory" />
          </div>
        </div>
      </div>
    </div>
  );
}
