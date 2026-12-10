/** Static catalogues for the editor: fonts, canvas sizes, shapes, ornaments, colours. */
import { cache } from 'fabric';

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
      await document.fonts.load(`700 24px "${name}"`).catch(() => []);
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
];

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

export interface ShapeDef {
  id: string;
  name: string;
  /** Primitive shapes keep live controls such as corner radius. */
  prim?: 'rect' | 'rounded' | 'circle' | 'ellipse' | 'triangle' | 'pill' | 'frame' | 'ring';
  /** Outline in a 100 × 100 box. */
  d?: string;
}

export const SHAPES: ShapeDef[] = [
  { id: 'rect', name: 'Square', prim: 'rect' },
  { id: 'rounded', name: 'Rounded square', prim: 'rounded' },
  { id: 'circle', name: 'Circle', prim: 'circle' },
  { id: 'ellipse', name: 'Ellipse', prim: 'ellipse' },
  { id: 'triangle', name: 'Triangle', prim: 'triangle' },
  { id: 'pill', name: 'Pill', prim: 'pill' },
  { id: 'diamond', name: 'Diamond', d: polygon(4) },
  { id: 'pentagon', name: 'Pentagon', d: polygon(5) },
  { id: 'hexagon', name: 'Hexagon', d: polygon(6, 0) },
  { id: 'octagon', name: 'Octagon', d: polygon(8, 22.5) },
  { id: 'star', name: 'Star', d: star(5, 20) },
  { id: 'sparkle', name: 'Sparkle', d: 'M 50 0 C 53 32 68 47 100 50 C 68 53 53 68 50 100 C 47 68 32 53 0 50 C 32 47 47 32 50 0 Z' },
  { id: 'burst', name: 'Burst', d: star(12, 38) },
  { id: 'heart', name: 'Heart', d: 'M 50 92 C 20 70 0 52 0 30 C 0 13 13 2 27 2 C 37 2 45 7 50 16 C 55 7 63 2 73 2 C 87 2 100 13 100 30 C 100 52 80 70 50 92 Z' },
  { id: 'arrow', name: 'Arrow', d: 'M 0 34 L 58 34 L 58 10 L 100 50 L 58 90 L 58 66 L 0 66 Z' },
  { id: 'chevron', name: 'Chevron', d: 'M 0 0 L 55 0 L 100 50 L 55 100 L 0 100 L 45 50 Z' },
  { id: 'plus', name: 'Plus', d: 'M 36 0 L 64 0 L 64 36 L 100 36 L 100 64 L 64 64 L 64 100 L 36 100 L 36 64 L 0 64 L 0 36 L 36 36 Z' },
  { id: 'bubble', name: 'Speech bubble', d: 'M 12 4 L 88 4 Q 100 4 100 16 L 100 62 Q 100 74 88 74 L 46 74 L 22 96 L 26 74 L 12 74 Q 0 74 0 62 L 0 16 Q 0 4 12 4 Z' },
  { id: 'arch', name: 'Arch', d: 'M 0 100 L 0 50 A 50 50 0 0 1 100 50 L 100 100 Z' },
  { id: 'half', name: 'Half circle', d: 'M 0 50 A 50 50 0 0 1 100 50 Z' },
  { id: 'blob', name: 'Blob', d: 'M 52 3 C 75 0 97 16 98 42 C 99 64 90 84 68 94 C 47 103 22 95 9 76 C -3 58 1 33 17 18 C 27 9 39 5 52 3 Z' },
  { id: 'shield', name: 'Shield', d: 'M 50 0 L 96 14 L 96 50 C 96 76 76 92 50 100 C 24 92 4 76 4 50 L 4 14 Z' },
  { id: 'frame', name: 'Frame', prim: 'frame' },
  { id: 'ring', name: 'Ring', prim: 'ring' },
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

const rays = (n: number, r1: number, r2: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `<line x1="${f(100 + r1 * Math.cos(a))}" y1="${f(100 + r1 * Math.sin(a))}" x2="${f(100 + r2 * Math.cos(a))}" y2="${f(100 + r2 * Math.sin(a))}"/>`;
  }).join('');

const dots = (cols: number, rows: number) =>
  Array.from({ length: cols * rows }, (_, i) => {
    const x = 20 + (i % cols) * (160 / (cols - 1));
    const y = 20 + Math.floor(i / cols) * (160 / (rows - 1));
    return `<circle cx="${f(x)}" cy="${f(y)}" r="4" fill="currentColor" stroke="none"/>`;
  }).join('');

export const GRAPHICS: GraphicDef[] = [
  { id: 'sunburst', name: 'Sunburst', svg: svg(`<circle cx="100" cy="100" r="34"/>${rays(24, 48, 92)}`) },
  { id: 'arches', name: 'Nested arches', svg: svg('<path d="M20 190V100a80 80 0 0 1 160 0v90"/><path d="M44 190V104a56 56 0 0 1 112 0v86"/><path d="M68 190V108a32 32 0 0 1 64 0v82"/>') },
  { id: 'rings', name: 'Concentric rings', svg: svg('<circle cx="100" cy="100" r="90"/><circle cx="100" cy="100" r="66"/><circle cx="100" cy="100" r="42"/><circle cx="100" cy="100" r="18"/>') },
  { id: 'waves', name: 'Waves', svg: svg('<path d="M5 60c32-36 63 36 95 0s63 36 95 0"/><path d="M5 100c32-36 63 36 95 0s63 36 95 0"/><path d="M5 140c32-36 63 36 95 0s63 36 95 0"/>') },
  { id: 'dot-grid', name: 'Dot grid', svg: svg(dots(6, 6)) },
  { id: 'corner', name: 'Corner ornament', svg: svg('<path d="M10 190V40a30 30 0 0 1 30-30h150"/><path d="M30 190V60a30 30 0 0 1 30-30h130"/><circle cx="46" cy="46" r="5" fill="currentColor"/>') },
  { id: 'laurel', name: 'Laurel', svg: svg('<path d="M100 185C50 170 25 130 30 70"/><path d="M100 185c50-15 75-55 70-115"/><path d="M33 100c-14-4-20-14-20-26 12 2 20 10 20 26zM40 130c-15 0-24-8-28-20 13-2 23 5 28 20zM56 156c-14 4-25-1-33-11 12-6 24-3 33 11zM167 100c14-4 20-14 20-26-12 2-20 10-20 26zM160 130c15 0 24-8 28-20-13-2-23 5-28 20zM144 156c14 4 25-1 33-11-12-6-24-3-33 11z" fill="currentColor"/>') },
  { id: 'eight-star', name: 'Eight-point star', svg: svg('<rect x="38" y="38" width="124" height="124"/><rect x="38" y="38" width="124" height="124" transform="rotate(45 100 100)"/><circle cx="100" cy="100" r="30"/>') },
  { id: 'ribbon', name: 'Ribbon', svg: svg('<path d="M30 70h140v60H30z" fill="currentColor"/><path d="M30 70 6 62l12 34L6 130l24 0zM170 70l24-8-12 34 12 34h-24z" fill="currentColor"/>', '0 40 200 120') },
  { id: 'underline', name: 'Hand underline', svg: svg('<path d="M8 30c40-18 90-20 184-10M20 46c50-12 96-12 150-6" stroke-width="5"/>', '0 0 200 60') },
  { id: 'scribble', name: 'Scribble circle', svg: svg('<path d="M104 14c-48-4-90 30-92 82-2 50 40 90 92 88 50-2 86-40 84-88-2-44-36-76-80-80-40-4-76 22-84 60" stroke-width="4"/>') },
  { id: 'divider', name: 'Divider', svg: svg('<path d="M4 20h72M124 20h72"/><path d="M100 6l14 14-14 14-14-14z" fill="currentColor"/>', '0 0 200 40') },
  { id: 'molecule', name: 'Molecule', svg: svg('<path d="M100 30l52 30v60l-52 30-52-30V60z"/><path d="M100 30V4M152 120l22 13M48 120l-22 13"/><circle cx="100" cy="4" r="6" fill="currentColor"/><circle cx="176" cy="134" r="6" fill="currentColor"/><circle cx="24" cy="134" r="6" fill="currentColor"/>', '0 -6 200 170') },
  { id: 'orbit', name: 'Atom', svg: svg('<ellipse cx="100" cy="100" rx="92" ry="34"/><ellipse cx="100" cy="100" rx="92" ry="34" transform="rotate(60 100 100)"/><ellipse cx="100" cy="100" rx="92" ry="34" transform="rotate(120 100 100)"/><circle cx="100" cy="100" r="10" fill="currentColor"/>') },
];
