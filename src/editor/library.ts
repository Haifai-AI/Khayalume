/** Static catalogues for the editor: fonts, canvas sizes, shapes, ornaments, colours. */
import { cache } from 'fabric';
import { draw } from '../lib/forge';

// ───────────────────────── Fonts ─────────────────────────
export interface FontDef {
  name: string;
  /** Google Fonts axis list. Every entry was checked against the API. */
  q: string;
  group: 'Serif' | 'Sans' | 'Display' | 'Script' | 'Mono' | 'Arabic';
}

const RIBI = ':ital,wght@0,400;0,700;1,400;1,700';
const RB = ':wght@400;700';

export const FONTS: FontDef[] = [
  { name: 'Cormorant Garamond', q: RIBI, group: 'Serif' },
  { name: 'Playfair Display', q: RIBI, group: 'Serif' },
  { name: 'DM Serif Display', q: ':ital@0;1', group: 'Serif' },
  { name: 'Lora', q: RIBI, group: 'Serif' },
  { name: 'Cinzel', q: RB, group: 'Serif' },
  { name: 'Plus Jakarta Sans', q: RIBI, group: 'Sans' },
  { name: 'Inter', q: RIBI, group: 'Sans' },
  { name: 'Montserrat', q: RIBI, group: 'Sans' },
  { name: 'Poppins', q: RIBI, group: 'Sans' },
  { name: 'Raleway', q: RIBI, group: 'Sans' },
  { name: 'Space Grotesk', q: RB, group: 'Sans' },
  { name: 'Oswald', q: RB, group: 'Display' },
  { name: 'Bebas Neue', q: '', group: 'Display' },
  { name: 'Anton', q: '', group: 'Display' },
  { name: 'Dancing Script', q: RB, group: 'Script' },
  { name: 'Great Vibes', q: '', group: 'Script' },
  { name: 'Pacifico', q: '', group: 'Script' },
  { name: 'Caveat', q: RB, group: 'Script' },
  { name: 'JetBrains Mono', q: RIBI, group: 'Mono' },
  { name: 'Aref Ruqaa', q: RB, group: 'Arabic' },
  { name: 'Amiri', q: RIBI, group: 'Arabic' },
  { name: 'Cairo', q: RB, group: 'Arabic' },
  { name: 'Tajawal', q: RB, group: 'Arabic' },
];

const requested = new Set<string>();
const ready = new Map<string, Promise<void>>();

function requestCss(defs: FontDef[]) {
  const fresh = defs.filter((d) => !requested.has(d.name));
  if (!fresh.length) return;
  fresh.forEach((d) => requested.add(d.name));
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${fresh
    .map((d) => `family=${d.name.replace(/ /g, '+')}${d.q}`)
    .join('&')}&display=swap`;
  document.head.appendChild(link);
}

const timeout = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Resolves once the family can be drawn on a canvas (or after 4 s, so a dead network never blocks editing). */
export function ensureFont(name: string): Promise<void> {
  const def = FONTS.find((f) => f.name === name);
  if (!def || !document.fonts) return Promise.resolve();
  let p = ready.get(name);
  if (!p) {
    requestCss([def]);
    const load = async () => {
      // The stylesheet has to arrive before document.fonts knows the family.
      for (let i = 0; i < 25; i++) {
        const faces = await document.fonts.load(`400 24px "${name}"`).catch(() => []);
        if (faces.length) break;
        await timeout(120);
      }
      // Every face the family has, or the first italic line is drawn in a slanted fallback.
      const faces = def.q.includes('ital') ? ['700', 'italic 400', 'italic 700'] : ['700'];
      await Promise.all(faces.map((f) => document.fonts.load(`${f} 24px "${name}"`).catch(() => [])));
      // Anything measured before the font arrived used a fallback face.
      cache.clearFontCache(name);
    };
    p = Promise.race([load(), timeout(4000)]);
    ready.set(name, p);
  }
  return p;
}

/** Fetch the stylesheets for every family so the font menu can preview each name in its own face. */
export const requestAllFonts = () => requestCss(FONTS);

// ───────────────────────── Sizes ─────────────────────────
export interface SizePreset {
  name: string;
  w: number;
  h: number;
  note: string;
}

export const SIZES: SizePreset[] = [
  { name: 'Instagram post', w: 1080, h: 1080, note: 'Square' },
  { name: 'Instagram story', w: 1080, h: 1920, note: '9 : 16' },
  { name: 'Presentation', w: 1920, h: 1080, note: '16 : 9' },
  { name: 'Poster', w: 1587, h: 2245, note: 'A-series portrait' },
  { name: 'YouTube thumbnail', w: 1280, h: 720, note: '16 : 9' },
  { name: 'Facebook cover', w: 1640, h: 924, note: 'Banner' },
  { name: 'Document', w: 1240, h: 1754, note: 'A4 at 150 dpi' },
  { name: 'Business card', w: 1050, h: 600, note: '3.5 × 2 in' },
  { name: 'Logo', w: 800, h: 800, note: 'Square' },
  { name: 'Web page', w: 1440, h: 900, note: 'Desktop' },
  { name: 'Whiteboard', w: 3000, h: 2000, note: 'Roomy' },
  { name: 'Scientific figure', w: 1600, h: 1200, note: '4 : 3' },
];

// ───────────────────────── Colours ─────────────────────────
export const PALETTE = [
  '#000000', '#3B3B3B', '#737373', '#BFBFBF', '#FFFFFF', '#FFF3E6', '#CDAA7D', '#9C7A4E',
  '#641C34', '#2B0A16', '#C2557A', '#E11D48', '#F97316', '#FACC15', '#84CC16', '#4FA387',
  '#14B8A6', '#0EA5E9', '#6A8BE0', '#4338CA', '#8B5CF6', '#D946EF', '#F9A8D4', '#FDE68A',
];

export interface GradientDef {
  name: string;
  stops: string[];
  angle: number;
  radial?: boolean;
}

export const GRADIENTS: GradientDef[] = [
  { name: 'Velvet', stops: ['#641C34', '#1A060D'], angle: 135 },
  { name: 'Gold leaf', stops: ['#F6E2BD', '#CDAA7D', '#9C7A4E'], angle: 120 },
  { name: 'Ivory', stops: ['#FFFFFF', '#FFF3E6', '#EAD7BD'], angle: 160 },
  { name: 'Dusk', stops: ['#2B0A16', '#6A3A7C', '#E08A6A'], angle: 160 },
  { name: 'Emerald', stops: ['#0F3D33', '#4FA387', '#CDEBD9'], angle: 140 },
  { name: 'Lapis', stops: ['#0B1437', '#3B5BDB', '#A5B4FC'], angle: 150 },
  { name: 'Sunrise', stops: ['#F97316', '#FACC15'], angle: 45 },
  { name: 'Rose', stops: ['#F9A8D4', '#C2557A', '#641C34'], angle: 150 },
  { name: 'Ocean', stops: ['#0EA5E9', '#14B8A6', '#D1FAE5'], angle: 135 },
  { name: 'Orchid', stops: ['#8B5CF6', '#D946EF', '#FDE68A'], angle: 120 },
  { name: 'Graphite', stops: ['#111111', '#3B3B3B'], angle: 180 },
  { name: 'Paper', stops: ['#FBF7F0', '#EFE6D8'], angle: 180 },
  { name: 'Ember', stops: ['#FDE68A', '#F97316', '#641C34'], angle: 0, radial: true },
  { name: 'Halo', stops: ['#FFF3E6', '#CDAA7D', '#2B0A16'], angle: 0, radial: true },
  { name: 'Lagoon', stops: ['#D1FAE5', '#14B8A6', '#0B1437'], angle: 0, radial: true },
  { name: 'Riso', stops: ['#FF5C8A', '#FFD23F'], angle: 90 },
  { name: 'Fig', stops: ['#3B1D4A', '#8E3B6E', '#F2A7A0'], angle: 200 },
  { name: 'Olive', stops: ['#F4EDD8', '#A3A36A', '#44502E'], angle: 170 },
];

export { MOODS, type Mood } from '../lib/moods';


// ───────────────────────── Shapes ─────────────────────────
const f = (n: number) => Math.round(n * 100) / 100;

function polygon(sides: number, rot = -90): string {
  const pts = Array.from({ length: sides }, (_, i) => {
    const a = ((rot + (360 / sides) * i) * Math.PI) / 180;
    return `${f(50 + 50 * Math.cos(a))} ${f(50 + 50 * Math.sin(a))}`;
  });
  return `M ${pts.join(' L ')} Z`;
}

function star(points: number, inner: number): string {
  const pts = Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? inner : 50;
    const a = ((-90 + (180 / points) * i) * Math.PI) / 180;
    return `${f(50 + r * Math.cos(a))} ${f(50 + r * Math.sin(a))}`;
  });
  return `M ${pts.join(' L ')} Z`;
}

function gear(teeth: number): string {
  const pts: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const step = 360 / teeth;
    [
      [36, -0.28],
      [50, -0.16],
      [50, 0.16],
      [36, 0.28],
    ].forEach(([r, k]) => {
      const a = ((-90 + step * (i + k)) * Math.PI) / 180;
      pts.push(`${f(50 + r * Math.cos(a))} ${f(50 + r * Math.sin(a))}`);
    });
  }
  // The second sub-path runs the other way round, which punches the hole.
  return `M ${pts.join(' L ')} Z M 64 50 A 14 14 0 1 0 36 50 A 14 14 0 1 0 64 50 Z`;
}

function sine(periods: number, amp: number): string {
  let d = `M 0 50`;
  const half = 100 / (periods * 2);
  for (let i = 0; i < periods * 2; i++) d += ` Q ${f(half * (i + 0.5))} ${i % 2 ? 50 + amp * 2 : 50 - amp * 2} ${f(half * (i + 1))} 50`;
  return d;
}

export type ShapeGroup = 'Basics' | 'Stars and seals' | 'Arches and labels' | 'Arrows' | 'Organic' | 'Blocks' | 'Hand-drawn';

export interface ShapeDef {
  id: string;
  name: string;
  group: ShapeGroup;
  /** Primitive shapes keep live controls such as corner radius. */
  prim?: 'rect' | 'rounded' | 'circle' | 'ellipse' | 'triangle' | 'pill' | 'frame' | 'ring';
  /** Outline in a square box, 100 units wide unless `box` says otherwise. */
  d?: string;
  box?: number;
  /** Line work: placed as a stroke with no fill. */
  stroke?: boolean;
}

const B = 'Basics';
const S = 'Stars and seals';
const A = 'Arches and labels';
const W = 'Arrows';
const O = 'Organic';
const K = 'Blocks';
const H = 'Hand-drawn';

export const SHAPE_GROUPS: ShapeGroup[] = [B, S, A, W, O, K, H];

export const SHAPES: ShapeDef[] = [
  { id: 'rect', name: 'Square', group: B, prim: 'rect' },
  { id: 'rounded', name: 'Rounded square', group: B, prim: 'rounded' },
  { id: 'circle', name: 'Circle', group: B, prim: 'circle' },
  { id: 'ellipse', name: 'Ellipse', group: B, prim: 'ellipse' },
  { id: 'triangle', name: 'Triangle', group: B, prim: 'triangle' },
  { id: 'pill', name: 'Pill', group: B, prim: 'pill' },
  { id: 'frame', name: 'Frame', group: B, prim: 'frame' },
  { id: 'ring', name: 'Ring', group: B, prim: 'ring' },
  { id: 'diamond', name: 'Diamond', group: B, d: polygon(4) },
  { id: 'pentagon', name: 'Pentagon', group: B, d: polygon(5) },
  { id: 'hexagon', name: 'Hexagon', group: B, d: polygon(6, 0) },
  { id: 'octagon', name: 'Octagon', group: B, d: polygon(8, 22.5) },
  { id: 'right-triangle', name: 'Right triangle', group: B, d: 'M 0 0 L 0 100 L 100 100 Z' },
  { id: 'parallelogram', name: 'Parallelogram', group: B, d: 'M 26 10 L 100 10 L 74 90 L 0 90 Z' },
  { id: 'trapezoid', name: 'Trapezoid', group: B, d: 'M 22 12 L 78 12 L 100 88 L 0 88 Z' },
  { id: 'half', name: 'Half circle', group: B, d: 'M 0 50 A 50 50 0 0 1 100 50 Z' },
  { id: 'quarter', name: 'Quarter circle', group: B, d: 'M 0 0 L 100 0 A 100 100 0 0 1 0 100 Z' },
  { id: 'pie', name: 'Three-quarter pie', group: B, d: 'M 50 50 L 50 0 A 50 50 0 1 1 0 50 Z' },
  { id: 'plus', name: 'Plus', group: B, d: 'M 36 0 L 64 0 L 64 36 L 100 36 L 100 64 L 64 64 L 64 100 L 36 100 L 36 64 L 0 64 L 0 36 L 36 36 Z' },
  { id: 'heart', name: 'Heart', group: B, d: 'M 50 92 C 20 70 0 52 0 30 C 0 13 13 2 27 2 C 37 2 45 7 50 16 C 55 7 63 2 73 2 C 87 2 100 13 100 30 C 100 52 80 70 50 92 Z' },

  { id: 'star', name: 'Star', group: S, d: star(5, 20) },
  { id: 'star-4', name: 'Four-point star', group: S, d: star(4, 19) },
  { id: 'star-6', name: 'Six-point star', group: S, d: star(6, 28.9) },
  { id: 'khatam', name: 'Eight-point star', group: S, d: star(8, 38.3) },
  { id: 'sparkle', name: 'Sparkle', group: S, d: 'M 50 0 C 53 32 68 47 100 50 C 68 53 53 68 50 100 C 47 68 32 53 0 50 C 32 47 47 32 50 0 Z' },
  { id: 'burst', name: 'Burst', group: S, d: star(12, 38) },
  { id: 'starburst', name: 'Starburst', group: S, d: star(22, 40) },
  { id: 'shout', name: 'Shout', group: S, box: 200, d: draw('star', { n: 14, inner: 0.72, twist: 0.35 }) },
  { id: 'seal', name: 'Seal', group: S, box: 200, d: draw('seal', { n: 16, depth: 0.08 }) },
  { id: 'stamp', name: 'Stamp edge', group: S, box: 200, d: draw('seal', { n: 30, depth: 0.06, sharp: 1 }) },
  { id: 'flower-5', name: 'Five-petal flower', group: S, box: 200, d: draw('flower', { n: 5, depth: 0.5, point: 0.6 }) },
  { id: 'flower-8', name: 'Daisy', group: S, box: 200, d: draw('flower', { n: 8, depth: 0.62, point: 1.1 }) },
  { id: 'clover', name: 'Clover', group: S, box: 200, d: draw('flower', { n: 4, depth: 0.42, point: 0.45 }) },
  { id: 'gear', name: 'Gear', group: S, d: gear(10) },
  { id: 'shield', name: 'Shield', group: S, d: 'M 50 0 L 96 14 L 96 50 C 96 76 76 92 50 100 C 24 92 4 76 4 50 L 4 14 Z' },
  { id: 'crescent', name: 'Crescent', group: S, box: 200, d: draw('crescent', { phase: 0.42, tilt: -30 }) },

  { id: 'arch', name: 'Arch', group: A, d: 'M 0 100 L 0 50 A 50 50 0 0 1 100 50 L 100 100 Z' },
  { id: 'pointed-arch', name: 'Pointed arch', group: A, d: 'M 6 100 L 6 48 Q 8 18 50 0 Q 92 18 94 48 L 94 100 Z' },
  { id: 'ogee-arch', name: 'Ogee arch', group: A, d: 'M 4 100 L 4 52 C 4 32 24 30 37 19 C 45 12 48 6 50 0 C 52 6 55 12 63 19 C 76 30 96 32 96 52 L 96 100 Z' },
  { id: 'horseshoe', name: 'Horseshoe arch', group: A, d: 'M 18 100 L 18 79 A 46 46 0 1 1 82 79 L 82 100 Z' },
  { id: 'window', name: 'Tall window', group: A, d: 'M 22 100 L 22 28 A 28 28 0 0 1 78 28 L 78 100 Z' },
  { id: 'ticket', name: 'Ticket', group: A, d: 'M 0 20 L 100 20 L 100 42 A 8 8 0 0 0 100 58 L 100 80 L 0 80 L 0 58 A 8 8 0 0 0 0 42 Z' },
  { id: 'cartouche', name: 'Label', group: A, d: 'M 12 20 L 88 20 A 12 12 0 0 0 100 32 L 100 68 A 12 12 0 0 0 88 80 L 12 80 A 12 12 0 0 0 0 68 L 0 32 A 12 12 0 0 0 12 20 Z' },
  { id: 'tag', name: 'Price tag', group: A, d: 'M 0 50 L 28 12 L 100 12 L 100 88 L 28 88 Z M 32 50 a 7 7 0 1 0 -14 0 a 7 7 0 1 0 14 0 Z' },
  { id: 'bookmark', name: 'Bookmark', group: A, d: 'M 16 0 L 84 0 L 84 100 L 50 76 L 16 100 Z' },
  { id: 'banner', name: 'Banner', group: A, d: 'M 0 26 L 100 26 L 86 50 L 100 74 L 0 74 L 14 50 Z' },
  { id: 'pennant', name: 'Pennant', group: A, d: 'M 0 8 L 100 50 L 0 92 Z' },
  { id: 'bubble', name: 'Speech bubble', group: A, d: 'M 12 4 L 88 4 Q 100 4 100 16 L 100 62 Q 100 74 88 74 L 46 74 L 22 96 L 26 74 L 12 74 Q 0 74 0 62 L 0 16 Q 0 4 12 4 Z' },
  { id: 'bubble-round', name: 'Round bubble', group: A, d: 'M 50 6 C 80 6 100 23 100 45 C 100 67 80 84 50 84 C 44 84 38 83 33 82 L 10 98 L 17 74 C 6 67 0 57 0 45 C 0 23 20 6 50 6 Z' },
  { id: 'pin', name: 'Map pin', group: A, d: 'M 50 100 C 22 64 12 50 12 37 A 38 38 0 1 1 88 37 C 88 50 78 64 50 100 Z M 64 37 A 14 14 0 1 0 36 37 A 14 14 0 1 0 64 37 Z' },

  { id: 'arrow', name: 'Arrow', group: W, d: 'M 0 34 L 58 34 L 58 10 L 100 50 L 58 90 L 58 66 L 0 66 Z' },
  { id: 'arrow-double', name: 'Double arrow', group: W, d: 'M 0 50 L 28 16 L 28 37 L 72 37 L 72 16 L 100 50 L 72 84 L 72 63 L 28 63 L 28 84 Z' },
  { id: 'arrow-turn', name: 'Turn arrow', group: W, d: 'M 0 100 L 0 42 Q 0 22 20 22 L 62 22 L 62 2 L 100 36 L 62 70 L 62 50 L 28 50 L 28 100 Z' },
  { id: 'chevron', name: 'Chevron', group: W, d: 'M 0 0 L 55 0 L 100 50 L 55 100 L 0 100 L 45 50 Z' },
  { id: 'pointer', name: 'Pointer', group: W, d: 'M 0 4 L 100 50 L 0 96 L 22 50 Z' },
  { id: 'caret', name: 'Caret', group: W, d: 'M 0 76 L 50 24 L 100 76 L 82 76 L 50 46 L 18 76 Z' },

  { id: 'blob', name: 'Blob', group: O, d: 'M 52 3 C 75 0 97 16 98 42 C 99 64 90 84 68 94 C 47 103 22 95 9 76 C -3 58 1 33 17 18 C 27 9 39 5 52 3 Z' },
  { id: 'blob-2', name: 'Pebble', group: O, box: 200, d: draw('blob', { n: 5, wobble: 0.34 }, 11) },
  { id: 'blob-3', name: 'Puddle', group: O, box: 200, d: draw('blob', { n: 8, wobble: 0.38 }, 23) },
  { id: 'blob-4', name: 'Amoeba', group: O, box: 200, d: draw('blob', { n: 10, wobble: 0.5 }, 5) },
  { id: 'cloud', name: 'Cloud', group: O, d: 'M 24 82 A 21 21 0 0 1 20 41 A 27 27 0 0 1 70 30 A 23 23 0 0 1 80 82 Z' },
  { id: 'drop', name: 'Drop', group: O, d: 'M 50 0 C 58 20 88 44 88 64 A 38 38 0 0 1 12 64 C 12 44 42 20 50 0 Z' },
  { id: 'leaf', name: 'Leaf', group: O, d: 'M 50 0 C 92 22 100 62 50 100 C 0 62 8 22 50 0 Z' },
  { id: 'petal', name: 'Petal', group: O, d: 'M 50 0 Q 104 50 50 100 Q -4 50 50 0 Z' },
  { id: 'lightning', name: 'Lightning', group: O, d: 'M 58 0 L 14 56 L 44 56 L 34 100 L 86 38 L 54 38 Z' },
  { id: 'hills', name: 'Hills', group: O, d: 'M 0 90 L 32 28 L 50 60 L 66 40 L 100 90 Z' },
  { id: 'wave-band', name: 'Wave', group: O, d: 'M 0 46 C 22 16 42 16 58 40 C 72 62 88 58 100 44 L 100 90 L 0 90 Z' },
  { id: 'flame', name: 'Flame', group: O, d: 'M 50 0 C 54 24 84 40 84 66 A 34 34 0 0 1 16 66 C 16 52 26 44 32 34 C 36 44 42 46 44 40 C 46 28 44 14 50 0 Z' },

  { id: 'leaf-block', name: 'Leaf block', group: K, d: 'M 0 0 L 50 0 A 50 50 0 0 1 100 50 L 100 100 L 50 100 A 50 50 0 0 1 0 50 Z' },
  { id: 'd-block', name: 'D block', group: K, d: 'M 0 0 L 50 0 A 50 50 0 0 1 50 100 L 0 100 Z' },
  { id: 'arc-band', name: 'Arc band', group: K, d: 'M 0 100 A 100 100 0 0 1 100 0 L 100 36 A 64 64 0 0 0 36 100 Z' },
  { id: 'stairs', name: 'Stairs', group: K, d: 'M 0 100 L 0 66 L 33 66 L 33 33 L 66 33 L 66 0 L 100 0 L 100 100 Z' },
  { id: 'hourglass', name: 'Hourglass', group: K, d: 'M 0 0 L 100 0 L 50 50 L 100 100 L 0 100 L 50 50 Z' },
  { id: 'checker', name: 'Checker', group: K, d: 'M 0 0 H 50 V 50 H 0 Z M 50 50 H 100 V 100 H 50 Z' },
  { id: 'notch', name: 'Notched square', group: K, d: 'M 0 0 L 100 0 L 100 100 L 0 100 Z M 50 30 A 20 20 0 1 0 50 70 A 20 20 0 1 0 50 30 Z' },
  { id: 'bite', name: 'Bitten circle', group: K, d: 'M 50 0 A 50 50 0 1 1 0 50 L 50 50 Z' },
  { id: 'cross-x', name: 'Cross', group: K, d: 'M 20 0 L 50 30 L 80 0 L 100 20 L 70 50 L 100 80 L 80 100 L 50 70 L 20 100 L 0 80 L 30 50 L 0 20 Z' },
  { id: 'quarters', name: 'Four quarters', group: K, d: 'M 0 0 H 46 A 46 46 0 0 1 0 46 Z M 100 0 V 46 A 46 46 0 0 1 54 0 Z M 100 100 H 54 A 46 46 0 0 1 100 54 Z M 0 100 V 54 A 46 46 0 0 1 46 100 Z' },

  { id: 'hd-underline', name: 'Underline', group: H, stroke: true, d: 'M 2 44 C 30 30 62 26 98 34 M 14 56 C 40 46 64 44 88 48' },
  { id: 'hd-squiggle', name: 'Squiggle', group: H, stroke: true, d: sine(4, 9) },
  { id: 'hd-zigzag', name: 'Zigzag', group: H, stroke: true, d: 'M 0 58 L 12.5 42 L 25 58 L 37.5 42 L 50 58 L 62.5 42 L 75 58 L 87.5 42 L 100 58' },
  { id: 'hd-loops', name: 'Loops', group: H, stroke: true, d: 'M 0 62 C 10 62 18 52 22 42 C 28 26 14 20 12 34 C 10 48 30 62 44 62 C 54 62 60 52 64 42 C 70 26 56 20 54 34 C 52 48 72 62 86 62 L 100 62' },
  { id: 'hd-circle', name: 'Circled', group: H, stroke: true, d: 'M 54 6 C 28 2 6 22 5 50 C 4 78 26 96 54 94 C 80 92 96 72 95 48 C 94 26 76 8 52 8 C 32 8 14 20 10 40' },
  { id: 'hd-arrow', name: 'Sketched arrow', group: H, stroke: true, d: 'M 4 50 C 30 46 62 48 94 50 M 72 30 L 95 50 L 70 72' },
  { id: 'hd-curve-arrow', name: 'Curved arrow', group: H, stroke: true, d: 'M 6 84 C 18 34 58 16 92 32 M 72 14 L 93 32 L 70 46' },
  { id: 'hd-check', name: 'Tick', group: H, stroke: true, d: 'M 8 54 L 38 84 L 94 14' },
  { id: 'hd-cross', name: 'Crossed out', group: H, stroke: true, d: 'M 10 12 L 90 88 M 90 10 L 12 90' },
  { id: 'hd-brace', name: 'Brace', group: H, stroke: true, d: 'M 66 2 C 38 2 56 46 30 50 C 56 54 38 98 66 98' },
  { id: 'hd-rays', name: 'Emphasis', group: H, stroke: true, d: 'M 50 44 L 50 6 M 26 52 L 6 24 M 74 52 L 94 24' },
  { id: 'hd-asterisk', name: 'Asterisk', group: H, stroke: true, d: 'M 50 6 L 50 94 M 12 28 L 88 72 M 88 28 L 12 72' },
  { id: 'hd-star', name: 'One-line star', group: H, stroke: true, d: 'M 50 4 L 79 96 L 3 39 L 97 39 L 21 96 Z' },
  { id: 'hd-box', name: 'Rough box', group: H, stroke: true, d: 'M 6 9 L 94 5 L 96 93 L 4 95 L 7 6' },
  { id: 'hd-spiral', name: 'Swirl', group: H, stroke: true, box: 200, d: draw('spiral', { turns: 3.25, ease: 1 }) },
  { id: 'hd-scribble', name: 'Scribble', group: H, stroke: true, box: 200, d: draw('scribble', { loops: 3, mess: 0.25, squash: 0.7 }, 4) },
];

export interface LineDef {
  id: string;
  name: string;
  dash?: number[];
  arrow?: 'end' | 'both';
  width: number;
}

export const LINES: LineDef[] = [
  { id: 'line', name: 'Line', width: 4 },
  { id: 'thick', name: 'Thick line', width: 10 },
  { id: 'dashed', name: 'Dashed line', width: 4, dash: [16, 12] },
  { id: 'dotted', name: 'Dotted line', width: 5, dash: [1, 12] },
  { id: 'arrow-line', name: 'Arrow', width: 4, arrow: 'end' },
  { id: 'arrow-both', name: 'Double arrow', width: 4, arrow: 'both' },
];

// ───────────────────────── Ornaments ─────────────────────────
export interface GraphicDef {
  id: string;
  name: string;
  /** Inline SVG. `currentColor` is replaced with the chosen colour when placed. */
  svg: string;
}

const svg = (body: string, vb = '0 0 200 200') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [f(100 + r * Math.cos(a)), f(100 + r * Math.sin(a))];
};

const rays = (n: number, r1: number, r2: number) =>
  Array.from({ length: n }, (_, i) => {
    const [x1, y1] = polar(r1, (i / n) * 360);
    const [x2, y2] = polar(r2, (i / n) * 360);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');

const dots = (cols: number, rows: number) =>
  Array.from({ length: cols * rows }, (_, i) => {
    const x = 20 + (i % cols) * (160 / (cols - 1));
    const y = 20 + Math.floor(i / cols) * (160 / (rows - 1));
    return `<circle cx="${f(x)}" cy="${f(y)}" r="4" fill="currentColor" stroke="none"/>`;
  }).join('');

/** Leaves set around a circle: a full wreath, or half of one. */
const wreath = (count: number, from: number, to: number, r = 78) =>
  Array.from({ length: count }, (_, i) => {
    const deg = from + ((to - from) * i) / (count - 1);
    const [x, y] = polar(r, deg);
    return `<path d="M0 -15C9 -7 9 7 0 15C-9 7 -9 -7 0 -15Z" fill="currentColor" stroke="none" transform="translate(${x} ${y}) rotate(${f(deg + 38)})"/>`;
  }).join('');

/** A stem with leaves either side. */
const branch = () => {
  const leaves = Array.from({ length: 7 }, (_, i) => {
    const y = 172 - i * 22;
    const side = i % 2 ? 1 : -1;
    const x = 100 + Math.sin(i * 0.6) * 6;
    return `<path d="M0 0C${14 * side} -14 ${34 * side} -16 ${46 * side} -30C${28 * side} -34 ${8 * side} -24 0 0Z" fill="currentColor" stroke="none" transform="translate(${f(x)} ${y})"/>`;
  }).join('');
  return `<path d="M100 196C92 140 108 90 100 16"/>${leaves}`;
};

const cornerPiece = (t: string) => `<g transform="${t}"><path d="M10 70V34a24 24 0 0 1 24-24h36"/><path d="M22 70V44a22 22 0 0 1 22-22h26"/><circle cx="36" cy="36" r="4" fill="currentColor" stroke="none"/></g>`;

const barcode = () => {
  const widths = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 2, 1, 3, 1, 4, 1, 2, 1, 1, 3, 2];
  let x = 14;
  let out = '';
  widths.forEach((w, i) => {
    if (i % 2 === 0) out += `<rect x="${f(x)}" y="30" width="${f(w * 3.1)}" height="${i % 6 === 0 ? 110 : 96}" fill="currentColor" stroke="none"/>`;
    x += w * 3.1;
  });
  return out;
};

const scallops = () => Array.from({ length: 8 }, (_, i) => `<path d="M${i * 25} 10a12.5 12.5 0 0 0 25 0" />`).join('');

export const GRAPHICS: GraphicDef[] = [
  { id: 'sunburst', name: 'Sunburst', svg: svg(`<circle cx="100" cy="100" r="34"/>${rays(24, 48, 92)}`) },
  { id: 'arches', name: 'Nested arches', svg: svg('<path d="M20 190V100a80 80 0 0 1 160 0v90"/><path d="M44 190V104a56 56 0 0 1 112 0v86"/><path d="M68 190V108a32 32 0 0 1 64 0v82"/>') },
  { id: 'rings', name: 'Concentric rings', svg: svg('<circle cx="100" cy="100" r="90"/><circle cx="100" cy="100" r="66"/><circle cx="100" cy="100" r="42"/><circle cx="100" cy="100" r="18"/>') },
  { id: 'waves', name: 'Waves', svg: svg('<path d="M5 60c32-36 63 36 95 0s63 36 95 0"/><path d="M5 100c32-36 63 36 95 0s63 36 95 0"/><path d="M5 140c32-36 63 36 95 0s63 36 95 0"/>') },
  { id: 'dot-grid', name: 'Dot grid', svg: svg(dots(6, 6)) },
  { id: 'corner', name: 'Corner ornament', svg: svg('<path d="M10 190V40a30 30 0 0 1 30-30h150"/><path d="M30 190V60a30 30 0 0 1 30-30h130"/><circle cx="46" cy="46" r="5" fill="currentColor"/>') },
  { id: 'corners', name: 'Four corners', svg: svg(`${cornerPiece('')}${cornerPiece('translate(200 0) scale(-1 1)')}${cornerPiece('translate(0 200) scale(1 -1)')}${cornerPiece('translate(200 200) scale(-1 -1)')}`) },
  { id: 'laurel', name: 'Laurel', svg: svg(`${wreath(8, 100, 250)}${wreath(8, 80, -70)}`) },
  { id: 'wreath', name: 'Wreath', svg: svg(wreath(20, 0, 342)) },
  { id: 'branch', name: 'Branch', svg: svg(branch()) },
  { id: 'eight-star', name: 'Star in a square', svg: svg('<rect x="38" y="38" width="124" height="124"/><rect x="38" y="38" width="124" height="124" transform="rotate(45 100 100)"/><circle cx="100" cy="100" r="30"/>') },
  { id: 'lattice-tile', name: 'Lattice tile', svg: svg(`<path d="${draw('lattice', { cells: 2, core: 0.45 })}"/>`) },
  { id: 'rosette-12', name: 'Twelve-fold rosette', svg: svg(`<path d="${draw('rosette', { n: 12, skip: 5, rings: 2 })}"/>`) },
  { id: 'compass', name: 'Compass rose', svg: svg('<circle cx="100" cy="100" r="70"/><path d="M100 46L108 92 154 100 108 108 100 154 92 108 46 100 92 92Z" transform="rotate(45 100 100)"/><path d="M100 8L113 87 192 100 113 113 100 192 87 113 8 100 87 87Z" fill="currentColor" stroke="none"/>') },
  { id: 'moon-star', name: 'Crescent and star', svg: svg(`<path d="${draw('crescent', { phase: 0.36, tilt: -25 })}" fill="currentColor" stroke="none"/><path d="M0 -20L5.9 -6.2 20 -6.2 8.8 3 12.4 17 0 8.6 -12.4 17 -8.8 3 -20 -6.2 -5.9 -6.2Z" fill="currentColor" stroke="none" transform="translate(128 86)"/>`) },
  { id: 'sun', name: 'Sun', svg: svg(`<circle cx="100" cy="100" r="40" fill="currentColor" stroke="none"/>${rays(12, 56, 88)}`.replace(/<line /g, '<line stroke-width="7" ')) },
  { id: 'ribbon', name: 'Ribbon', svg: svg('<path d="M30 70h140v60H30z" fill="currentColor"/><path d="M30 70 6 62l12 34L6 130l24 0zM170 70l24-8-12 34 12 34h-24z" fill="currentColor"/>', '0 40 200 120') },
  { id: 'scroll-banner', name: 'Curved banner', svg: svg('<path d="M24 96C70 70 130 70 176 96L176 140C130 114 70 114 24 140Z" fill="currentColor" stroke="none"/><path d="M24 96L4 86 14 112 4 132 24 140ZM176 96L196 86 186 112 196 132 176 140Z" fill="currentColor" stroke="none" opacity="0.75"/>', '0 60 200 90') },
  { id: 'crown', name: 'Crown', svg: svg('<path d="M24 150L14 66 62 104 100 44 138 104 186 66 176 150Z" fill="currentColor" stroke="none"/><rect x="24" y="160" width="152" height="14" rx="4" fill="currentColor" stroke="none"/>') },
  { id: 'underline', name: 'Hand underline', svg: svg('<path d="M8 30c40-18 90-20 184-10M20 46c50-12 96-12 150-6" stroke-width="5"/>', '0 0 200 60') },
  { id: 'scribble', name: 'Scribble circle', svg: svg('<path d="M104 14c-48-4-90 30-92 82-2 50 40 90 92 88 50-2 86-40 84-88-2-44-36-76-80-80-40-4-76 22-84 60" stroke-width="4"/>') },
  { id: 'divider', name: 'Divider', svg: svg('<path d="M4 20h72M124 20h72"/><path d="M100 6l14 14-14 14-14-14z" fill="currentColor"/>', '0 0 200 40') },
  { id: 'flourish', name: 'Flourish divider', svg: svg('<path d="M100 22C84 6 60 8 56 22C52 36 76 38 76 24M100 22C116 6 140 8 144 22C148 36 124 38 124 24"/><path d="M56 22H6M144 22h50"/><circle cx="100" cy="22" r="4" fill="currentColor" stroke="none"/>', '0 0 200 44') },
  { id: 'scallop-border', name: 'Scallop border', svg: svg(scallops(), '0 4 200 22') },
  { id: 'dot-ring', name: 'Ring of dots', svg: svg(Array.from({ length: 28 }, (_, i) => { const [x, y] = polar(86, (i / 28) * 360); return `<circle cx="${x}" cy="${y}" r="4.5" fill="currentColor" stroke="none"/>`; }).join('')) },
  { id: 'bracket-frame', name: 'Bracket frame', svg: svg('<path d="M50 14H14v172h36M150 14h36v172h-36" stroke-width="5"/>') },
  { id: 'browser', name: 'Browser window', svg: svg('<rect x="6" y="6" width="188" height="138" rx="10"/><path d="M6 34h188"/><circle cx="22" cy="20" r="4" fill="currentColor" stroke="none"/><circle cx="36" cy="20" r="4" fill="currentColor" stroke="none"/><circle cx="50" cy="20" r="4" fill="currentColor" stroke="none"/><rect x="70" y="13" width="100" height="14" rx="7"/>', '0 0 200 150') },
  { id: 'phone', name: 'Phone', svg: svg('<rect x="8" y="6" width="104" height="208" rx="20"/><rect x="42" y="16" width="36" height="9" rx="4.5" fill="currentColor" stroke="none"/><path d="M46 202h28"/>', '0 0 120 220') },
  { id: 'polaroid', name: 'Instant photo', svg: svg('<path d="M10 6H170V200H10Z M24 20V140H156V20Z" fill="currentColor" stroke="none" fill-rule="evenodd"/>', '0 0 180 206') },
  { id: 'sticky', name: 'Sticky note', svg: svg('<path d="M10 10H190V140L140 190H10Z" fill="currentColor" stroke="none"/><path d="M190 140H140V190Z" fill="currentColor" stroke="none" opacity="0.55"/>') },
  { id: 'tape', name: 'Tape', svg: svg('<path d="M8 6L14 14 8 22 14 30 8 38 14 46 8 54H192L186 46 192 38 186 30 192 22 186 14 192 6Z" fill="currentColor" stroke="none" opacity="0.7"/>', '0 0 200 60') },
  { id: 'barcode', name: 'Barcode', svg: svg(barcode(), '0 20 200 130') },
  { id: 'molecule', name: 'Molecule', svg: svg('<path d="M100 30l52 30v60l-52 30-52-30V60z"/><path d="M100 30V4M152 120l22 13M48 120l-22 13"/><circle cx="100" cy="4" r="6" fill="currentColor"/><circle cx="176" cy="134" r="6" fill="currentColor"/><circle cx="24" cy="134" r="6" fill="currentColor"/>', '0 -6 200 170') },
  { id: 'orbit', name: 'Atom', svg: svg('<ellipse cx="100" cy="100" rx="92" ry="34"/><ellipse cx="100" cy="100" rx="92" ry="34" transform="rotate(60 100 100)"/><ellipse cx="100" cy="100" rx="92" ry="34" transform="rotate(120 100 100)"/><circle cx="100" cy="100" r="10" fill="currentColor"/>') },
  { id: 'axes', name: 'Chart axes', svg: svg('<path d="M20 10V180H190"/><path d="M12 22L20 10 28 22M178 172L190 180 178 188"/><path d="M40 150L80 110 110 128 170 50" stroke-width="5"/>') },
  { id: 'flask', name: 'Flask', svg: svg('<path d="M78 14h44M86 14v62L36 168a12 12 0 0 0 10 18h108a12 12 0 0 0 10-18L114 76V14"/><path d="M58 130h84"/><circle cx="92" cy="154" r="6" fill="currentColor" stroke="none"/><circle cx="118" cy="146" r="4" fill="currentColor" stroke="none"/>') },
];
