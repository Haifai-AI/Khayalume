/**
 * Pattern Forge: shapes drawn from a few numbers.
 *
 * Every generator returns an SVG path in a 200 × 200 box centred on (100, 100).
 * Nothing here touches the DOM or the canvas library, so the homepage can use it too.
 */

export interface ForgeParam {
  key: string;
  label: string;
  min: number;
  max: number;
  step?: number;
  def: number;
}

export interface ForgeDef {
  id: string;
  name: string;
  /** Drawn as a filled shape or as line work. */
  paint: 'fill' | 'stroke';
  /** True when the shape has a random ingredient worth reshuffling. */
  seeded?: boolean;
  params: ForgeParam[];
  build: (p: Record<string, number>, seed: number) => string;
}

const TAU = Math.PI * 2;
const C = 100;
const R = 96;
const n2 = (v: number) => Math.round(v * 100) / 100;
const xy = (r: number, a: number, cx = C, cy = C): [number, number] => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const P = ([x, y]: [number, number]) => `${n2(x)} ${n2(y)}`;
const poly = (pts: [number, number][], close = true) => `M ${pts.map(P).join(' L ')}${close ? ' Z' : ''}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const clampInt = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v)));

/** Small repeatable random source, so a seed always draws the same shape. */
export function rng(seed: number) {
  let t = (seed * 2654435761) >>> 0 || 1;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** A smooth curve through the points (Catmull-Rom, written as cubic Béziers). */
export function smooth(pts: [number, number][], closed: boolean): string {
  const n = pts.length;
  if (n < 3) return poly(pts, closed);
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.min(n - 1, Math.max(0, i))]);
  let d = `M ${P(pts[0])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${P(c1)} ${P(c2)} ${P(p2)}`;
  }
  return closed ? `${d} Z` : d;
}

const circle = (cx: number, cy: number, r: number) =>
  `M ${n2(cx - r)} ${n2(cy)} a ${n2(r)} ${n2(r)} 0 1 0 ${n2(r * 2)} 0 a ${n2(r)} ${n2(r)} 0 1 0 ${n2(-r * 2)} 0 Z`;

/** Value noise in one dimension, smooth between whole numbers. */
function noise1(rand: () => number, size: number) {
  const v = Array.from({ length: size + 2 }, rand);
  return (x: number) => {
    const i = Math.floor(x) % size;
    const f = x - Math.floor(x);
    const s = f * f * (3 - 2 * f);
    return v[i] * (1 - s) + v[i + 1] * s;
  };
}

export const FORGE: ForgeDef[] = [
  {
    id: 'rosette',
    name: 'Star rosette',
    paint: 'stroke',
    params: [
      { key: 'n', label: 'Points', min: 5, max: 24, def: 8 },
      { key: 'skip', label: 'Weave', min: 2, max: 11, def: 3 },
      { key: 'rings', label: 'Rings', min: 1, max: 4, def: 2 },
    ],
    build({ n, skip, rings }) {
      const N = clampInt(n, 5, 24);
      const k = clampInt(skip, 2, Math.max(2, Math.floor((N - 1) / 2)));
      const g = gcd(N, k);
      const out: string[] = [];
      for (let ring = 0; ring < clampInt(rings, 1, 4); ring++) {
        const r = R * Math.pow(0.62, ring);
        const turn = ring % 2 ? Math.PI / N : 0;
        for (let s = 0; s < g; s++) {
          const pts: [number, number][] = [];
          for (let j = 0; j < N / g; j++) pts.push(xy(r, -Math.PI / 2 + turn + ((s + j * k) % N) * (TAU / N)));
          out.push(poly(pts));
        }
      }
      return out.join(' ');
    },
  },
  {
    id: 'star',
    name: 'Star',
    paint: 'fill',
    params: [
      { key: 'n', label: 'Points', min: 3, max: 32, def: 8 },
      { key: 'inner', label: 'Depth', min: 0.1, max: 0.95, step: 0.01, def: 0.55 },
      { key: 'twist', label: 'Twist', min: 0, max: 1, step: 0.01, def: 0 },
    ],
    build({ n, inner, twist }) {
      const N = clampInt(n, 3, 32);
      return poly(
        Array.from({ length: N * 2 }, (_, i) => xy(i % 2 ? R * inner : R, -Math.PI / 2 + (i + (i % 2 ? twist : 0)) * (Math.PI / N))),
      );
    },
  },
  {
    id: 'flower',
    name: 'Flower',
    paint: 'fill',
    params: [
      { key: 'n', label: 'Petals', min: 3, max: 16, def: 6 },
      { key: 'depth', label: 'Depth', min: 0.1, max: 0.9, step: 0.01, def: 0.55 },
      { key: 'point', label: 'Pointedness', min: 0.3, max: 2.4, step: 0.02, def: 0.7 },
    ],
    build({ n, depth, point }) {
      const N = clampInt(n, 3, 16);
      const steps = Math.min(360, N * 28);
      return poly(
        Array.from({ length: steps }, (_, i) => {
          const a = (i / steps) * TAU;
          return xy(R * (1 - depth) + R * depth * Math.pow(Math.abs(Math.cos((N * a) / 2)), point), a - Math.PI / 2);
        }),
      );
    },
  },
  {
    id: 'seal',
    name: 'Seal',
    paint: 'fill',
    params: [
      { key: 'n', label: 'Scallops', min: 6, max: 48, def: 18 },
      { key: 'depth', label: 'Depth', min: 0.02, max: 0.25, step: 0.005, def: 0.07 },
      { key: 'sharp', label: 'Sharpness', min: 0, max: 1, step: 0.01, def: 0 },
    ],
    build({ n, depth, sharp }) {
      const N = clampInt(n, 6, 48);
      const steps = Math.min(480, N * 14);
      return poly(
        Array.from({ length: steps }, (_, i) => {
          const a = (i / steps) * TAU;
          const round = 0.5 + 0.5 * Math.cos(N * a);
          const saw = 1 - Math.abs((((N * a) / TAU) % 1) * 2 - 1);
          return xy(R * (1 - depth) + R * depth * (round * (1 - sharp) + saw * sharp), a - Math.PI / 2);
        }),
      );
    },
  },
  {
    id: 'burst',
    name: 'Sunburst',
    paint: 'fill',
    params: [
      { key: 'n', label: 'Rays', min: 4, max: 60, def: 20 },
      { key: 'inner', label: 'Centre gap', min: 0, max: 0.85, step: 0.01, def: 0.3 },
      { key: 'width', label: 'Ray width', min: 0.08, max: 0.92, step: 0.01, def: 0.5 },
    ],
    build({ n, inner, width }) {
      const N = clampInt(n, 4, 60);
      const ri = Math.max(0.5, R * inner);
      const out: string[] = [];
      for (let i = 0; i < N; i++) {
        const a0 = -Math.PI / 2 + (i - width / 2) * (TAU / N);
        const a1 = a0 + width * (TAU / N);
        out.push(`M ${P(xy(ri, a0))} L ${P(xy(R, a0))} A ${R} ${R} 0 0 1 ${P(xy(R, a1))} L ${P(xy(ri, a1))} A ${n2(ri)} ${n2(ri)} 0 0 0 ${P(xy(ri, a0))} Z`);
      }
      return out.join(' ');
    },
  },
  {
    id: 'guilloche',
    name: 'Guilloche',
    paint: 'stroke',
    params: [
      { key: 'lobes', label: 'Lobes', min: 2, max: 24, def: 9 },
      { key: 'amp', label: 'Depth', min: 0.04, max: 0.7, step: 0.01, def: 0.32 },
      { key: 'passes', label: 'Passes', min: 1, max: 10, def: 5 },
    ],
    build({ lobes, amp, passes }) {
      const k = clampInt(lobes, 2, 24);
      const m = clampInt(passes, 1, 10);
      const steps = Math.min(300, Math.max(96, k * 14));
      const out: string[] = [];
      for (let j = 0; j < m; j++) {
        const phase = (j / m) * TAU;
        out.push(
          poly(
            Array.from({ length: steps }, (_, i) => {
              const a = (i / steps) * TAU;
              return xy(R * (1 - amp) + R * amp * Math.cos(k * a + phase), a);
            }),
          ),
        );
      }
      return out.join(' ');
    },
  },
  {
    id: 'spiro',
    name: 'Spirograph',
    paint: 'stroke',
    params: [
      { key: 'ring', label: 'Ring teeth', min: 5, max: 30, def: 11 },
      { key: 'wheel', label: 'Wheel teeth', min: 1, max: 29, def: 4 },
      { key: 'pen', label: 'Pen offset', min: 0.2, max: 1.6, step: 0.02, def: 1 },
    ],
    build({ ring, wheel, pen }) {
      const N = clampInt(ring, 5, 30);
      const m = clampInt(wheel, 1, N - 1);
      const rho = m / N;
      const turns = m / gcd(N, m);
      const steps = Math.min(1400, Math.ceil(turns * 90));
      const reach = 1 - rho + rho * pen;
      const s = R / reach;
      return poly(
        Array.from({ length: steps }, (_, i) => {
          const t = (i / steps) * TAU * turns;
          const q = ((1 - rho) / rho) * t;
          return [C + s * ((1 - rho) * Math.cos(t) + rho * pen * Math.cos(q)), C + s * ((1 - rho) * Math.sin(t) - rho * pen * Math.sin(q))];
        }),
      );
    },
  },
  {
    id: 'mandala',
    name: 'Mandala',
    paint: 'stroke',
    params: [
      { key: 'n', label: 'Petals', min: 4, max: 24, def: 10 },
      { key: 'layers', label: 'Layers', min: 1, max: 5, def: 3 },
      { key: 'bulge', label: 'Fullness', min: 0.3, max: 1.6, step: 0.02, def: 0.9 },
    ],
    build({ n, layers, bulge }) {
      const N = clampInt(n, 4, 24);
      const L = clampInt(layers, 1, 5);
      const out: string[] = [circle(C, C, R * 0.1)];
      for (let l = 0; l < L; l++) {
        const r0 = R * (0.1 + (0.9 * l) / L);
        const r1 = R * (0.1 + (0.9 * (l + 1)) / L);
        const half = (Math.PI / N) * bulge;
        for (let i = 0; i < N; i++) {
          const a = -Math.PI / 2 + (i + (l % 2 ? 0.5 : 0)) * (TAU / N);
          const mid = (r0 + r1) / 2;
          out.push(`M ${P(xy(r0, a))} Q ${P(xy(mid, a - half))} ${P(xy(r1, a))} Q ${P(xy(mid, a + half))} ${P(xy(r0, a))} Z`);
        }
      }
      return out.join(' ');
    },
  },
  {
    id: 'lattice',
    name: 'Star lattice',
    paint: 'stroke',
    params: [
      { key: 'cells', label: 'Tiles', min: 1, max: 6, def: 3 },
      { key: 'depth', label: 'Star depth', min: 0.45, max: 0.98, step: 0.005, def: 0.765 },
      { key: 'core', label: 'Inner star', min: 0, max: 0.8, step: 0.01, def: 0.4 },
    ],
    build({ cells, depth, core }) {
      const N = clampInt(cells, 1, 6);
      const cell = 192 / N;
      const out: string[] = [];
      const star = (cx: number, cy: number, r: number) =>
        poly(Array.from({ length: 16 }, (_, i) => xy(i % 2 ? r * depth : r, (i * Math.PI) / 8, cx, cy)));
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const cx = 4 + cell * (x + 0.5);
          const cy = 4 + cell * (y + 0.5);
          out.push(star(cx, cy, cell / 2));
          if (core > 0.02) out.push(star(cx, cy, (cell / 2) * core));
        }
      return out.join(' ');
    },
  },
  {
    id: 'blob',
    name: 'Blob',
    paint: 'fill',
    seeded: true,
    params: [
      { key: 'n', label: 'Bumps', min: 3, max: 12, def: 6 },
      { key: 'wobble', label: 'Wobble', min: 0, max: 0.6, step: 0.01, def: 0.3 },
    ],
    build({ n, wobble }, seed) {
      const N = clampInt(n, 3, 12);
      const rand = rng(seed);
      return smooth(
        Array.from({ length: N }, (_, i) => xy(R * (1 - wobble * rand()), (i / N) * TAU + (rand() - 0.5) * 0.3)),
        true,
      );
    },
  },
  {
    id: 'waves',
    name: 'Waves',
    paint: 'stroke',
    params: [
      { key: 'lines', label: 'Lines', min: 1, max: 16, def: 6 },
      { key: 'amp', label: 'Height', min: 0, max: 40, step: 0.5, def: 12 },
      { key: 'freq', label: 'Ripples', min: 0.5, max: 6, step: 0.05, def: 2 },
      { key: 'drift', label: 'Drift', min: 0, max: 1, step: 0.01, def: 0.12 },
    ],
    build({ lines, amp, freq, drift }) {
      const N = clampInt(lines, 1, 16);
      const gap = N > 1 ? Math.min(22, 150 / (N - 1)) : 0;
      const out: string[] = [];
      for (let l = 0; l < N; l++) {
        const y0 = C + (l - (N - 1) / 2) * gap;
        const pts: [number, number][] = [];
        const steps = Math.round(Math.max(14, freq * 9));
        for (let i = 0; i <= steps; i++) pts.push([4 + (192 * i) / steps, y0 + amp * Math.sin((i / steps) * TAU * freq + l * drift * TAU)]);
        out.push(smooth(pts, false));
      }
      return out.join(' ');
    },
  },
  {
    id: 'ridge',
    name: 'Ridgeline',
    paint: 'stroke',
    seeded: true,
    params: [
      { key: 'rows', label: 'Lines', min: 4, max: 32, def: 18 },
      { key: 'peak', label: 'Peak', min: 0, max: 60, step: 0.5, def: 26 },
      { key: 'rough', label: 'Roughness', min: 2, max: 16, step: 0.2, def: 7 },
    ],
    build({ rows, peak, rough }, seed) {
      const N = clampInt(rows, 4, 32);
      const rand = rng(seed);
      const out: string[] = [];
      for (let r = 0; r < N; r++) {
        const y0 = 26 + (r / (N - 1)) * 164;
        const noise = noise1(rand, 20);
        const pts: [number, number][] = [];
        for (let i = 0; i <= 44; i++) {
          const u = i / 44;
          const envelope = Math.exp(-Math.pow((u - 0.5) / 0.19, 2));
          pts.push([4 + u * 192, y0 - peak * envelope * Math.pow(noise(u * rough), 1.6) * 1.8]);
        }
        out.push(poly(pts, false));
      }
      return out.join(' ');
    },
  },
  {
    id: 'rings',
    name: 'Rings',
    paint: 'stroke',
    params: [
      { key: 'count', label: 'Rings', min: 1, max: 16, def: 6 },
      { key: 'sweep', label: 'Sweep', min: 20, max: 360, def: 360 },
      { key: 'turn', label: 'Turn', min: 0, max: 90, def: 0 },
    ],
    build({ count, sweep, turn }) {
      const N = clampInt(count, 1, 16);
      const out: string[] = [];
      for (let i = 0; i < N; i++) {
        const r = R * ((i + 1) / N);
        if (sweep >= 359.5) {
          out.push(circle(C, C, r));
          continue;
        }
        const a0 = ((-90 - sweep / 2 + i * turn) * Math.PI) / 180;
        const a1 = a0 + (sweep * Math.PI) / 180;
        out.push(`M ${P(xy(r, a0))} A ${n2(r)} ${n2(r)} 0 ${sweep > 180 ? 1 : 0} 1 ${P(xy(r, a1))}`);
      }
      return out.join(' ');
    },
  },
  {
    id: 'arches',
    name: 'Arches',
    paint: 'stroke',
    params: [
      { key: 'count', label: 'Arches', min: 1, max: 12, def: 5 },
      { key: 'legs', label: 'Legs', min: 0, max: 1, step: 0.01, def: 0.6 },
    ],
    build({ count, legs }) {
      const N = clampInt(count, 1, 12);
      const out: string[] = [];
      const leg = legs * 96;
      const cy = C + (R - leg) / 2; // the whole figure stays centred as the legs grow
      for (let i = 0; i < N; i++) {
        const r = R * ((i + 1) / N);
        out.push(`M ${n2(C - r)} ${n2(cy + leg)} L ${n2(C - r)} ${n2(cy)} A ${n2(r)} ${n2(r)} 0 0 1 ${n2(C + r)} ${n2(cy)} L ${n2(C + r)} ${n2(cy + leg)}`);
      }
      return out.join(' ');
    },
  },
  {
    id: 'dots',
    name: 'Halftone',
    paint: 'fill',
    params: [
      { key: 'cols', label: 'Columns', min: 3, max: 20, def: 10 },
      { key: 'size', label: 'Dot size', min: 0.1, max: 1, step: 0.01, def: 0.6 },
      { key: 'fade', label: 'Fade', min: -1, max: 1, step: 0.02, def: 0.8 },
    ],
    build({ cols, size, fade }) {
      const N = clampInt(cols, 3, 20);
      const cell = 192 / N;
      const out: string[] = [];
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const cx = 4 + cell * (x + 0.5);
          const cy = 4 + cell * (y + 0.5);
          const d = Math.min(1, Math.hypot(cx - C, cy - C) / 110);
          const k = fade >= 0 ? 1 - fade * d : 1 + fade * (1 - d);
          const r = (cell / 2) * size * Math.max(0, k);
          if (r > 0.25) out.push(circle(cx, cy, r));
        }
      return out.join(' ') || circle(C, C, 1);
    },
  },
  {
    id: 'grid',
    name: 'Grid',
    paint: 'stroke',
    params: [
      { key: 'cols', label: 'Columns', min: 1, max: 24, def: 8 },
      { key: 'rows', label: 'Rows', min: 1, max: 24, def: 8 },
      { key: 'lean', label: 'Lean', min: -45, max: 45, def: 0 },
    ],
    build({ cols, rows, lean }) {
      const cn = clampInt(cols, 1, 24);
      const rn = clampInt(rows, 1, 24);
      const shift = Math.tan((lean * Math.PI) / 180) * 96;
      const out: string[] = [];
      for (let i = 0; i <= cn; i++) {
        const x = 4 + (192 * i) / cn;
        out.push(`M ${n2(x + shift)} 4 L ${n2(x - shift)} 196`);
      }
      for (let j = 0; j <= rn; j++) {
        const y = 4 + (192 * j) / rn;
        const off = shift * (1 - (2 * j) / rn);
        out.push(`M ${n2(4 + off)} ${n2(y)} L ${n2(196 + off)} ${n2(y)}`);
      }
      return out.join(' ');
    },
  },
  {
    id: 'zigzag',
    name: 'Zigzag',
    paint: 'stroke',
    params: [
      { key: 'rows', label: 'Rows', min: 1, max: 14, def: 5 },
      { key: 'teeth', label: 'Teeth', min: 2, max: 28, def: 9 },
      { key: 'amp', label: 'Height', min: 1, max: 30, step: 0.5, def: 10 },
    ],
    build({ rows, teeth, amp }) {
      const N = clampInt(rows, 1, 14);
      const T = clampInt(teeth, 2, 28);
      const gap = N > 1 ? Math.min(30, 150 / (N - 1)) : 0;
      const out: string[] = [];
      for (let r = 0; r < N; r++) {
        const y0 = C + (r - (N - 1) / 2) * gap;
        out.push(poly(Array.from({ length: T * 2 + 1 }, (_, i) => [4 + (192 * i) / (T * 2), y0 + (i % 2 ? -amp : amp)] as [number, number]), false));
      }
      return out.join(' ');
    },
  },
  {
    id: 'spiral',
    name: 'Spiral',
    paint: 'stroke',
    params: [
      { key: 'turns', label: 'Turns', min: 1, max: 14, step: 0.25, def: 5 },
      { key: 'ease', label: 'Tightness', min: 0.5, max: 2.5, step: 0.02, def: 1 },
    ],
    build({ turns, ease }) {
      const steps = Math.min(400, Math.ceil(turns * 18));
      return smooth(
        Array.from({ length: steps + 1 }, (_, i) => {
          const u = i / steps;
          return xy(R * Math.pow(u, ease), u * turns * TAU - Math.PI / 2);
        }),
        false,
      );
    },
  },
  {
    id: 'polygon',
    name: 'Soft polygon',
    paint: 'fill',
    params: [
      { key: 'n', label: 'Sides', min: 3, max: 12, def: 6 },
      { key: 'round', label: 'Rounding', min: 0, max: 1, step: 0.01, def: 0.35 },
    ],
    build({ n, round }) {
      const N = clampInt(n, 3, 12);
      const v = Array.from({ length: N }, (_, i) => xy(R, -Math.PI / 2 + (i / N) * TAU));
      const t = round * 0.5;
      let d = '';
      for (let i = 0; i < N; i++) {
        const prev = v[(i + N - 1) % N];
        const cur = v[i];
        const next = v[(i + 1) % N];
        const a: [number, number] = [cur[0] + (prev[0] - cur[0]) * t, cur[1] + (prev[1] - cur[1]) * t];
        const b: [number, number] = [cur[0] + (next[0] - cur[0]) * t, cur[1] + (next[1] - cur[1]) * t];
        d += `${i ? ' L' : 'M'} ${P(a)} Q ${P(cur)} ${P(b)}`;
      }
      return `${d} Z`;
    },
  },
  {
    id: 'crescent',
    name: 'Crescent',
    paint: 'fill',
    params: [
      { key: 'phase', label: 'Thickness', min: 0.08, max: 0.9, step: 0.01, def: 0.4 },
      { key: 'tilt', label: 'Tilt', min: -180, max: 180, def: -30 },
    ],
    build({ phase, tilt }) {
      // A disc with a second, offset disc taken out of it.
      const ri = R * (1 - 0.35 * phase);
      const d = R * (0.9 * phase + 0.02);
      const x = (d * d + R * R - ri * ri) / (2 * d);
      const y = Math.sqrt(Math.max(0, R * R - x * x));
      const a = (tilt * Math.PI) / 180;
      const turn = (px: number, py: number): [number, number] => [C + px * Math.cos(a) - py * Math.sin(a), C + px * Math.sin(a) + py * Math.cos(a)];
      const top = turn(x, -y);
      const bottom = turn(x, y);
      return `M ${P(top)} A ${R} ${R} 0 ${x > 0 ? 1 : 0} 0 ${P(bottom)} A ${n2(ri)} ${n2(ri)} 0 ${x > d ? 1 : 0} 1 ${P(top)} Z`;
    },
  },
  {
    id: 'stripes',
    name: 'Stripes',
    paint: 'fill',
    params: [
      { key: 'n', label: 'Stripes', min: 2, max: 30, def: 9 },
      { key: 'fill', label: 'Thickness', min: 0.1, max: 0.9, step: 0.01, def: 0.5 },
      { key: 'lean', label: 'Lean', min: -60, max: 60, def: 30 },
    ],
    build({ n, fill, lean }) {
      const N = clampInt(n, 2, 30);
      const pitch = 192 / N;
      const shift = Math.tan((lean * Math.PI) / 180) * 96;
      const out: string[] = [];
      for (let i = 0; i < N; i++) {
        const x = 4 + pitch * i;
        const w = pitch * fill;
        out.push(`M ${n2(x + shift)} 4 L ${n2(x + w + shift)} 4 L ${n2(x + w - shift)} 196 L ${n2(x - shift)} 196 Z`);
      }
      return out.join(' ');
    },
  },
  {
    id: 'confetti',
    name: 'Confetti',
    paint: 'fill',
    seeded: true,
    params: [
      { key: 'count', label: 'Pieces', min: 6, max: 90, def: 36 },
      { key: 'size', label: 'Size', min: 2, max: 16, step: 0.2, def: 7 },
    ],
    build({ count, size }, seed) {
      const rand = rng(seed);
      const out: string[] = [];
      for (let i = 0; i < clampInt(count, 6, 90); i++) {
        const cx = 8 + rand() * 184;
        const cy = 8 + rand() * 184;
        const s = size * (0.5 + rand());
        const a = rand() * TAU;
        const kind = Math.floor(rand() * 3);
        if (kind === 0) out.push(circle(cx, cy, s / 2));
        else if (kind === 1) out.push(poly([0, 1, 2].map((k) => xy(s * 0.7, a + (k * TAU) / 3, cx, cy))));
        else out.push(poly([[-1, -0.35], [1, -0.35], [1, 0.35], [-1, 0.35]].map(([x, y]) => [cx + s * (x * Math.cos(a) - y * Math.sin(a)), cy + s * (x * Math.sin(a) + y * Math.cos(a))] as [number, number])));
      }
      return out.join(' ');
    },
  },
  {
    id: 'scribble',
    name: 'Scribble',
    paint: 'stroke',
    seeded: true,
    params: [
      { key: 'loops', label: 'Loops', min: 1, max: 9, step: 0.5, def: 3 },
      { key: 'mess', label: 'Mess', min: 0, max: 0.6, step: 0.01, def: 0.22 },
      { key: 'squash', label: 'Squash', min: 0.3, max: 1, step: 0.01, def: 0.8 },
    ],
    build({ loops, mess, squash }, seed) {
      const rand = rng(seed);
      const steps = Math.ceil(loops * 9);
      return smooth(
        Array.from({ length: steps + 1 }, (_, i) => {
          const a = (i / 9) * TAU;
          const r = R * (1 - mess * rand());
          return [C + r * Math.cos(a), C + r * squash * Math.sin(a)] as [number, number];
        }),
        false,
      );
    },
  },
];

export const forge = (id: string) => FORGE.find((f) => f.id === id)!;

export function defaults(def: ForgeDef): Record<string, number> {
  return Object.fromEntries(def.params.map((p) => [p.key, p.def]));
}

/** Convenience for templates and previews: a generator's path with some values changed. */
export function draw(id: string, values: Record<string, number> = {}, seed = 1): string {
  const def = forge(id);
  return def.build({ ...defaults(def), ...values }, seed);
}
