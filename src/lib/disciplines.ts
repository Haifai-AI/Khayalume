export type DisciplineId = 'graphic' | 'motion' | 'science' | 'web';

export interface Discipline {
  id: DisciplineId;
  label: string;
  doc: string;
  verb: string;
}

export const DISCIPLINES: Discipline[] = [
  { id: 'graphic', label: 'Graphic Design', doc: 'Exhibition Poster', verb: 'poster' },
  { id: 'motion', label: 'Video & Motion', doc: 'Brand Film · Scene 03', verb: 'motion sequence' },
  { id: 'science', label: 'Scientific Illustration', doc: 'Caffeine · Figure 2', verb: 'scientific figure' },
  { id: 'web', label: 'Web & Docs', doc: 'Maison Noor · Landing', verb: 'page' },
];

export const LAYERS: Record<DisciplineId, string[]> = {
  graphic: ['Calligraphy', 'Title · Al-Khayāl', 'Arch ornament', 'Background'],
  motion: ['Orb · keyframed', 'Title card', 'Camera', 'Score.wav'],
  science: ['Callouts', 'Atoms', 'Bonds', 'Plate grid'],
  web: ['Navigation', 'Hero section', 'Collection grid', 'Footer'],
};

export interface Swatch {
  name: string;
  hex: string;
}

export const SWATCHES: Swatch[] = [
  { name: 'Gold Leaf', hex: '#CDAA7D' },
  { name: 'Ivory', hex: '#FFF3E6' },
  { name: 'Wine Rose', hex: '#C2557A' },
  { name: 'Emerald', hex: '#4FA387' },
  { name: 'Lapis', hex: '#6A8BE0' },
];

const RULES: [DisciplineId, RegExp][] = [
  ['motion', /video|animat|motion|film|reel|trailer|keyframe|intro|clip|gif|cinematic|teaser/i],
  ['science', /scien|diagram|molecul|cell|dna|protein|chemi|physic|biolog|anatom|figure|equation|lab|atom|enzyme/i],
  ['web', /web|site|landing|page|doc|document|report|article|blog|presentation|slide|deck|pitch|newsletter/i],
];

/** Picks the discipline a free-text prompt most likely belongs to. */
export function classifyPrompt(prompt: string): DisciplineId {
  for (const [id, re] of RULES) if (re.test(prompt)) return id;
  return 'graphic';
}
