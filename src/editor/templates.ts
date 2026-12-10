import { makeGradient, type Builder, type Template } from './core';

const SERIF = 'Cormorant Garamond';
const SANS = 'Plus Jakarta Sans';
const GOLD = '#CDAA7D';
const IVORY = '#FFF3E6';
const WINE = '#641C34';
const VELVET = '#2B0A16';
const INK = '#1A060D';

const ARCH = 'M 0 100 L 0 50 A 50 50 0 0 1 100 50 L 100 100';
const HEX = 'M 50 0 L 93.3 25 L 93.3 75 L 50 100 L 6.7 75 L 6.7 25 Z';
const SPARK = 'M 50 0 C 53 32 68 47 100 50 C 68 53 53 68 50 100 C 47 68 32 53 0 50 C 32 47 47 32 50 0 Z';

const outline = (stroke: string, width: number) => ({ fill: '', stroke, strokeWidth: width });

export const TEMPLATES: Template[] = [
  {
    id: 'atelier-poster',
    name: 'Exhibition poster',
    tag: 'Poster',
    w: 1587,
    h: 2245,
    build(b: Builder) {
      b.background(makeGradient({ stops: ['#3A0F1F', VELVET, INK], angle: 180 }));
      b.rect(70, 70, 1447, 2105, { ...outline('rgba(205,170,125,0.55)', 3), name: 'Border' });
      b.path(ARCH, 793.5, 900, 8.6, { ...outline(GOLD, 5), name: 'Arch' });
      b.path(ARCH, 793.5, 930, 7.4, { ...outline('rgba(205,170,125,0.45)', 3), name: 'Inner arch' });
      b.circle(793.5, 300, 9, { fill: GOLD, name: 'Dot' });
      b.text('AN EXHIBITION OF LIVING LETTERS', 193, 200, 1200, { size: 34, font: SANS, weight: 700, fill: GOLD, align: 'center', spacing: 420 });
      b.text('خَيَال', 393, 640, 800, { size: 330, font: 'Aref Ruqaa', weight: 700, fill: GOLD, align: 'center', rtl: true });
      b.text('The Art of\nCalligraphy', 193, 1420, 1200, { size: 190, font: SERIF, weight: 700, fill: IVORY, align: 'center', lineHeight: 0.98 });
      b.line(693, 1870, 893, 1870, GOLD, 3);
      b.text('12 — 28 March · Dar Al-Funoon Gallery', 193, 1910, 1200, { size: 46, font: SERIF, italic: true, fill: IVORY, align: 'center', opacity: 0.85 });
      b.text('KHAYALUME ATELIER', 193, 2050, 1200, { size: 28, font: SANS, weight: 700, fill: GOLD, align: 'center', spacing: 520 });
    },
  },
  {
    id: 'insta-quote',
    name: 'Quote card',
    tag: 'Instagram post',
    w: 1080,
    h: 1080,
    build(b) {
      b.background('#FBF5EC');
      b.rect(48, 48, 984, 984, { ...outline(GOLD, 2), name: 'Frame' });
      b.text('“', 440, 110, 200, { size: 260, font: SERIF, weight: 700, fill: GOLD, align: 'center' });
      b.text('Every masterpiece begins as an image passing through the mind.', 140, 350, 800, { size: 84, font: SERIF, italic: true, fill: VELVET, align: 'center', lineHeight: 1.08 });
      b.path(SPARK, 540, 800, 0.42, { fill: GOLD, name: 'Sparkle' });
      b.text('KHAYALUME JOURNAL', 140, 880, 800, { size: 24, font: SANS, weight: 700, fill: WINE, align: 'center', spacing: 460 });
    },
  },
  {
    id: 'insta-sale',
    name: 'Bold sale',
    tag: 'Instagram post',
    w: 1080,
    h: 1080,
    build(b) {
      b.background('#F4E9DA');
      b.circle(900, 170, 260, { fill: '#E7B8A4', name: 'Blush circle' });
      b.circle(1000, 1010, 230, { fill: WINE, name: 'Wine circle' });
      b.rect(90, 150, 300, 58, { fill: INK, rx: 29, ry: 29, name: 'Tag' });
      b.text('THIS WEEK ONLY', 90, 166, 300, { size: 22, font: SANS, weight: 700, fill: '#F4E9DA', align: 'center', spacing: 240 });
      b.text('SUMMER\nSALE', 86, 270, 900, { size: 220, font: 'Anton', fill: INK, lineHeight: 0.95 });
      b.text('up to', 96, 760, 300, { size: 54, font: SERIF, italic: true, fill: WINE });
      b.text('50% OFF', 90, 810, 700, { size: 150, font: 'Anton', fill: WINE });
      b.text('khayalume.studio', 96, 985, 420, { size: 30, font: SANS, weight: 700, fill: INK });
    },
  },
  {
    id: 'story-launch',
    name: 'Launch story',
    tag: 'Instagram story',
    w: 1080,
    h: 1920,
    build(b) {
      b.background(makeGradient({ stops: [VELVET, '#6A3A7C', '#E08A6A'], angle: 165 }));
      b.circle(540, 760, 330, { ...outline('rgba(255,243,230,0.55)', 3), name: 'Ring' });
      b.circle(540, 760, 250, { fill: 'rgba(255,243,230,0.12)', name: 'Glow' });
      b.path(SPARK, 540, 760, 2.1, { fill: IVORY, name: 'Sparkle' });
      b.text('NEW COLLECTION', 140, 300, 800, { size: 36, font: SANS, weight: 700, fill: IVORY, align: 'center', spacing: 520 });
      b.text('Aurora', 90, 1180, 900, { size: 250, font: SERIF, italic: true, weight: 700, fill: IVORY, align: 'center' });
      b.text('Light, bottled. Arriving the first of June.', 190, 1470, 700, { size: 44, font: SANS, fill: IVORY, align: 'center', opacity: 0.9, lineHeight: 1.3 });
      b.rect(340, 1650, 400, 96, { fill: IVORY, rx: 48, ry: 48, name: 'Button' });
      b.text('Swipe up', 340, 1678, 400, { size: 36, font: SANS, weight: 700, fill: VELVET, align: 'center' });
    },
  },
  {
    id: 'deck-title',
    name: 'Title slide',
    tag: 'Presentation',
    w: 1920,
    h: 1080,
    build(b) {
      b.background(IVORY);
      b.rect(0, 0, 760, 1080, { fill: VELVET, name: 'Panel' });
      b.path(ARCH, 380, 560, 4.6, { ...outline(GOLD, 4), name: 'Arch' });
      b.path(ARCH, 380, 590, 3.7, { ...outline('rgba(205,170,125,0.5)', 2), name: 'Inner arch' });
      b.text('خ', 230, 420, 300, { size: 260, font: 'Aref Ruqaa', weight: 700, fill: GOLD, align: 'center', rtl: true });
      b.text('BRAND STRATEGY · 2027', 880, 250, 900, { size: 26, font: SANS, weight: 700, fill: WINE, spacing: 420 });
      b.text('The shape of\nwhat comes next', 876, 320, 960, { size: 132, font: SERIF, weight: 700, fill: INK, lineHeight: 1.0 });
      b.line(880, 660, 1080, 660, GOLD, 4);
      b.text('A quarterly review of product, audience and craft — prepared for the leadership team.', 880, 710, 820, { size: 36, font: SANS, fill: '#4A3038', lineHeight: 1.4 });
      b.text('Presented by Layla Haddad', 880, 940, 800, { size: 28, font: SANS, weight: 700, fill: INK });
    },
  },
  {
    id: 'deck-stats',
    name: 'Key numbers',
    tag: 'Presentation',
    w: 1920,
    h: 1080,
    build(b) {
      b.background('#1A060D');
      b.text('RESULTS', 120, 110, 800, { size: 26, font: SANS, weight: 700, fill: GOLD, spacing: 520 });
      b.text('A year in three numbers', 116, 160, 1400, { size: 104, font: SERIF, weight: 700, fill: IVORY });
      const cards: [string, string, string][] = [
        ['4.2M', 'designs created', '#641C34'],
        ['38%', 'faster to first draft', '#3A0F1F'],
        ['96', 'countries reached', '#641C34'],
      ];
      cards.forEach(([num, label, fill], i) => {
        const x = 120 + i * 580;
        b.rect(x, 400, 520, 500, { fill, rx: 28, ry: 28, stroke: 'rgba(205,170,125,0.35)', strokeWidth: 2, name: 'Card' });
        b.text(num, x + 50, 500, 420, { size: 170, font: SERIF, weight: 700, fill: GOLD });
        b.line(x + 54, 720, x + 174, 720, IVORY, 3);
        b.text(label, x + 50, 760, 420, { size: 38, font: SANS, fill: IVORY, opacity: 0.9 });
      });
    },
  },
  {
    id: 'yt-thumb',
    name: 'Video thumbnail',
    tag: 'YouTube thumbnail',
    w: 1280,
    h: 720,
    build(b) {
      b.background(makeGradient({ stops: ['#1A060D', '#641C34'], angle: 110 }));
      b.circle(1010, 360, 280, { fill: GOLD, name: 'Sun' });
      b.circle(1010, 360, 340, { ...outline('rgba(205,170,125,0.5)', 4), name: 'Ring' });
      b.path('M 0 0 L 100 58 L 0 116 Z', 1030, 360, 1.9, { fill: VELVET, name: 'Play' });
      b.rect(70, 80, 250, 62, { fill: IVORY, rx: 10, ry: 10, name: 'Tag' });
      b.text('EPISODE 07', 70, 97, 250, { size: 26, font: SANS, weight: 700, fill: VELVET, align: 'center', spacing: 200 });
      b.text('HOW I\nDESIGN\nMOTION', 64, 180, 700, { size: 150, font: 'Anton', fill: IVORY, lineHeight: 0.98 });
    },
  },
  {
    id: 'science-figure',
    name: 'Labelled figure',
    tag: 'Scientific figure',
    w: 1600,
    h: 1200,
    build(b) {
      b.background('#FFFFFF');
      b.text('Figure 1', 100, 80, 400, { size: 30, font: SANS, weight: 700, fill: '#4FA387', spacing: 200 });
      b.text('Structure of a benzene ring', 100, 126, 1200, { size: 72, font: SERIF, weight: 700, fill: INK });
      b.line(100, 232, 1500, 232, '#D9D2C7', 2);
      b.path(HEX, 600, 660, 4.4, { ...outline(INK, 6), name: 'Ring' });
      b.circle(600, 660, 120, { ...outline('#4FA387', 5), strokeDashArray: [14, 12], name: 'Delocalised electrons' });
      const atoms: [number, number][] = [
        [600, 440], [790, 550], [790, 770], [600, 880], [410, 770], [410, 550],
      ];
      atoms.forEach(([x, y]) => {
        b.circle(x, y, 36, { fill: '#FFFFFF', stroke: INK, strokeWidth: 4, name: 'Atom' });
        b.text('C', x - 36, y - 25, 72, { size: 42, font: SANS, weight: 700, fill: INK, align: 'center' });
      });
      b.line(826, 540, 1030, 470, '#4FA387', 3);
      b.circle(826, 540, 7, { fill: '#4FA387', name: 'Marker' });
      b.text('Carbon atom', 1050, 430, 460, { size: 38, font: SANS, weight: 700, fill: INK });
      b.text('sp² hybridised, bonded to one hydrogen', 1050, 482, 460, { size: 28, font: SANS, fill: '#5B5560', lineHeight: 1.3 });
      b.line(700, 720, 1030, 800, '#4FA387', 3);
      b.circle(700, 720, 7, { fill: '#4FA387', name: 'Marker' });
      b.text('π electron cloud', 1050, 770, 460, { size: 38, font: SANS, weight: 700, fill: INK });
      b.text('six electrons shared evenly around the ring', 1050, 822, 460, { size: 28, font: SANS, fill: '#5B5560', lineHeight: 1.3 });
      b.text('Bond length 139 pm · bond angle 120° · formula C₆H₆', 100, 1080, 1400, { size: 28, font: SERIF, italic: true, fill: '#5B5560' });
    },
  },
  {
    id: 'web-hero',
    name: 'Landing page',
    tag: 'Web page',
    w: 1440,
    h: 900,
    build(b) {
      b.background('#FBF7F0');
      b.text('Maison Aurore', 80, 44, 400, { size: 34, font: SERIF, weight: 700, fill: INK });
      ['Collection', 'Atelier', 'Journal'].forEach((t, i) => b.text(t, 760 + i * 150, 52, 140, { size: 18, font: SANS, weight: 700, fill: '#5B4A50' }));
      b.rect(1220, 36, 140, 48, { fill: INK, rx: 24, ry: 24, name: 'Nav button' });
      b.text('Shop', 1220, 49, 140, { size: 18, font: SANS, weight: 700, fill: IVORY, align: 'center' });
      b.line(80, 110, 1360, 110, '#E5DBCB', 2);
      b.text('THE AUTUMN EDIT', 80, 220, 600, { size: 18, font: SANS, weight: 700, fill: '#9C7A4E', spacing: 420 });
      b.text('Perfume as\na quiet luxury.', 76, 262, 720, { size: 104, font: SERIF, weight: 700, fill: INK, lineHeight: 1.0 });
      b.text('Small-batch fragrances composed in Grasse, bottled by hand and delivered to your door.', 80, 520, 560, { size: 22, font: SANS, fill: '#5B4A50', lineHeight: 1.5 });
      b.rect(80, 650, 230, 64, { fill: WINE, rx: 32, ry: 32, name: 'Primary button' });
      b.text('Discover the scent', 80, 670, 230, { size: 18, font: SANS, weight: 700, fill: IVORY, align: 'center' });
      b.rect(330, 650, 190, 64, { ...outline(INK, 2), rx: 32, ry: 32, name: 'Secondary button' });
      b.text('Our story', 330, 670, 190, { size: 18, font: SANS, weight: 700, fill: INK, align: 'center' });
      b.rect(860, 180, 500, 620, { fill: makeGradient({ stops: ['#E7B8A4', '#C2557A', WINE], angle: 160 }), rx: 250, ry: 250, name: 'Hero image' });
      b.path(SPARK, 1110, 490, 1.5, { fill: IVORY, name: 'Sparkle' });
      b.rect(780, 640, 270, 110, { fill: '#FFFFFF', rx: 20, ry: 20, stroke: '#E5DBCB', strokeWidth: 2, name: 'Review card' });
      b.text('★★★★★', 804, 660, 240, { size: 22, font: SANS, fill: '#CDAA7D' });
      b.text('“Like walking through rain.”', 804, 696, 240, { size: 17, font: SERIF, italic: true, fill: INK });
    },
  },
  {
    id: 'business-card',
    name: 'Business card',
    tag: 'Business card',
    w: 1050,
    h: 600,
    build(b) {
      b.background(VELVET);
      b.rect(30, 30, 990, 540, { ...outline('rgba(205,170,125,0.6)', 2), name: 'Border' });
      b.text('خ', 80, 150, 240, { size: 230, font: 'Aref Ruqaa', weight: 700, fill: GOLD, align: 'center', rtl: true });
      b.line(370, 130, 370, 470, 'rgba(205,170,125,0.6)', 2);
      b.text('Layla Haddad', 420, 150, 560, { size: 64, font: SERIF, weight: 700, fill: IVORY });
      b.text('CREATIVE DIRECTOR', 422, 236, 560, { size: 20, font: SANS, weight: 700, fill: GOLD, spacing: 380 });
      b.text('layla@khayalume.studio\n+971 50 000 0000\nkhayalume.studio', 422, 320, 560, { size: 26, font: SANS, fill: IVORY, lineHeight: 1.6, opacity: 0.9 });
    },
  },
  {
    id: 'certificate',
    name: 'Certificate',
    tag: 'Document',
    w: 1754,
    h: 1240,
    build(b) {
      b.background('#FBF7F0');
      b.rect(50, 50, 1654, 1140, { ...outline(GOLD, 6), name: 'Outer border' });
      b.rect(76, 76, 1602, 1088, { ...outline('rgba(156,122,78,0.6)', 2), name: 'Inner border' });
      b.path(SPARK, 877, 190, 0.7, { fill: GOLD, name: 'Sparkle' });
      b.text('CERTIFICATE OF ACHIEVEMENT', 277, 270, 1200, { size: 34, font: SANS, weight: 700, fill: WINE, align: 'center', spacing: 520 });
      b.text('This is proudly presented to', 277, 380, 1200, { size: 40, font: SERIF, italic: true, fill: '#5B4A50', align: 'center' });
      b.text('Noor Al-Rashid', 177, 450, 1400, { size: 190, font: 'Great Vibes', fill: INK, align: 'center' });
      b.line(527, 720, 1227, 720, GOLD, 3);
      b.text('for outstanding work in visual design and for completing the Khayalume Masterclass with distinction.', 377, 760, 1000, { size: 34, font: SERIF, fill: '#4A3038', align: 'center', lineHeight: 1.35 });
      b.line(300, 1040, 640, 1040, INK, 2);
      b.text('Date', 300, 1054, 340, { size: 24, font: SANS, fill: '#5B4A50', align: 'center' });
      b.line(1114, 1040, 1454, 1040, INK, 2);
      b.text('Director', 1114, 1054, 340, { size: 24, font: SANS, fill: '#5B4A50', align: 'center' });
    },
  },
  {
    id: 'invitation',
    name: 'Invitation',
    tag: 'Document',
    w: 1240,
    h: 1754,
    build(b) {
      b.background(makeGradient({ stops: ['#0F3D33', '#0A2A24'], angle: 180 }));
      b.rect(60, 60, 1120, 1634, { ...outline('rgba(205,170,125,0.7)', 3), name: 'Border' });
      b.path(ARCH, 620, 650, 7.6, { ...outline(GOLD, 4), name: 'Arch' });
      b.text('YOU ARE INVITED', 220, 160, 800, { size: 30, font: SANS, weight: 700, fill: GOLD, align: 'center', spacing: 520 });
      b.text('An Evening\nof Light', 170, 490, 900, { size: 132, font: SERIF, italic: true, weight: 700, fill: IVORY, align: 'center', lineHeight: 1.0 });
      b.path(SPARK, 620, 880, 0.6, { fill: GOLD, name: 'Sparkle' });
      b.text('Saturday, the fourteenth of June\nat seven in the evening', 170, 1130, 900, { size: 50, font: SERIF, fill: IVORY, align: 'center', lineHeight: 1.35 });
      b.line(520, 1330, 720, 1330, GOLD, 3);
      b.text('The Glasshouse · 14 Garden Lane\nRSVP by 1 June', 170, 1380, 900, { size: 34, font: SANS, fill: IVORY, align: 'center', lineHeight: 1.5, opacity: 0.85 });
    },
  },
];

/** Which template the homepage "Open in editor" button starts from, per discipline. */
export const DISCIPLINE_TEMPLATE: Record<string, string> = {
  graphic: 'atelier-poster',
  motion: 'yt-thumb',
  science: 'science-figure',
  web: 'web-hero',
};
