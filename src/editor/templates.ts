import { draw } from '../lib/forge';
import { makeGradient, type Builder, type Template } from './core';

const SERIF = 'Cormorant Garamond';
const SANS = 'Plus Jakarta Sans';
const GOLD = '#CDAA7D';
const IVORY = '#FFF3E6';
const WINE = '#641C34';
const VELVET = '#2B0A16';
const INK = '#1A060D';
const PAPER = '#FBF7F0';

const ARCH = 'M 0 100 L 0 50 A 50 50 0 0 1 100 50 L 100 100';
const OGEE = 'M 4 100 L 4 52 C 4 32 24 30 37 19 C 45 12 48 6 50 0 C 52 6 55 12 63 19 C 76 30 96 32 96 52 L 96 100';
const HEX = 'M 50 0 L 93.3 25 L 93.3 75 L 50 100 L 6.7 75 L 6.7 25 Z';
const SPARK = 'M 50 0 C 53 32 68 47 100 50 C 68 53 53 68 50 100 C 47 68 32 53 0 50 C 32 47 47 32 50 0 Z';
const QUARTER = 'M 0 0 L 100 0 A 100 100 0 0 1 0 100 Z';
const DBLOCK = 'M 0 0 L 50 0 A 50 50 0 0 1 50 100 L 0 100 Z';
const TICKET = 'M 0 0 L 100 0 L 100 15 A 4 4 0 0 0 100 23 L 100 38.9 L 0 38.9 L 0 23 A 4 4 0 0 0 0 15 Z';

const outline = (stroke: string, width: number) => ({ fill: '', stroke, strokeWidth: width });
const lines = (stroke: string, width: number) => ({ fill: '', stroke, strokeWidth: width, strokeLineJoin: 'round', strokeLineCap: 'round' });

/** The filter chips, in the order they are shown. */
export const TEMPLATE_KINDS = ['Posters', 'Social', 'Slides', 'Print', 'Cards', 'Web', 'Science'];

export const TEMPLATES: Template[] = [
  // ───────────────────────── Posters ─────────────────────────
  {
    id: 'atelier-poster',
    name: 'Exhibition poster',
    kind: 'Posters',
    tag: 'Poster',
    w: 1587,
    h: 2245,
    build(b: Builder) {
      b.background(makeGradient({ stops: ['#3A0F1F', VELVET, INK], angle: 180 }));
      b.rect(70, 70, 1447, 2105, { ...outline('rgba(205,170,125,0.55)', 3), name: 'Border' });
      b.path(draw('lattice', { cells: 4, core: 0.42 }), 793.5, 930, 4.3, { ...lines('rgba(205,170,125,0.13)', 2), name: 'Lattice' });
      b.path(ARCH, 793.5, 900, 8.6, { ...outline(GOLD, 5), name: 'Arch' });
      b.path(ARCH, 793.5, 930, 7.4, { ...outline('rgba(205,170,125,0.45)', 3), name: 'Inner arch' });
      b.circle(793.5, 300, 9, { fill: GOLD, name: 'Dot' });
      b.text('SEVENTY YEARS OF ARABIC LETTERING', 193, 200, 1200, { size: 34, font: SANS, weight: 700, fill: GOLD, align: 'center', spacing: 380 });
      b.text('خَيَال', 393, 640, 800, { size: 330, font: 'Aref Ruqaa', weight: 700, fill: GOLD, align: 'center', rtl: true });
      b.text('The Line\nand the Reed', 193, 1420, 1200, { size: 186, font: SERIF, weight: 700, fill: IVORY, align: 'center', lineHeight: 0.98 });
      b.line(693, 1870, 893, 1870, GOLD, 3);
      b.text('12 to 28 March · Dar Al-Funoon, Kuwait City', 193, 1910, 1200, { size: 46, font: SERIF, italic: true, fill: IVORY, align: 'center', opacity: 0.85 });
      b.text('FREE ENTRY · OPEN DAILY, TEN TILL EIGHT', 193, 2050, 1200, { size: 28, font: SANS, weight: 700, fill: GOLD, align: 'center', spacing: 420 });
    },
  },
  {
    id: 'gig-poster',
    name: 'Gig poster',
    kind: 'Posters',
    tag: 'Poster',
    w: 1587,
    h: 2245,
    build(b) {
      b.background('#14110F');
      b.path(draw('ridge', { rows: 26, peak: 34, rough: 8 }, 12), 793.5, 760, 6.6, { ...lines('#F2B134', 4), name: 'Ridgeline' });
      b.text('OUD\n& SYNTH', 110, 1290, 1370, { size: 360, font: 'Anton', fill: '#F5E9D0', lineHeight: 0.92 });
      b.rect(118, 1200, 330, 64, { fill: '#F2B134', name: 'Tag' });
      b.text('ONE NIGHT ONLY', 118, 1217, 330, { size: 26, font: SANS, weight: 700, fill: '#14110F', align: 'center', spacing: 200 });
      b.line(118, 1990, 1469, 1990, '#F5E9D0', 3);
      b.text('Friday 21 November\nDoors at eight', 118, 2020, 700, { size: 50, font: SERIF, italic: true, fill: '#F5E9D0', lineHeight: 1.15 });
      b.text('THE BOILER HOUSE\nTICKETS ON THE DOOR', 769, 2030, 700, { size: 30, font: SANS, weight: 700, fill: '#F2B134', align: 'right', spacing: 260, lineHeight: 1.5 });
    },
  },
  {
    id: 'open-studio',
    name: 'Open studio flyer',
    kind: 'Posters',
    tag: 'Document',
    w: 1240,
    h: 1754,
    build(b) {
      b.background('#FFF8E7');
      b.circle(420, 520, 360, { fill: '#FF5C8A', name: 'Pink circle' });
      b.path(QUARTER, 820, 640, 6.4, { fill: '#2D5BFF', globalCompositeOperation: 'multiply', name: 'Blue quarter' });
      b.path(DBLOCK, 300, 880, 4.4, { fill: '#FFD23F', globalCompositeOperation: 'multiply', angle: 90, name: 'Yellow block' });
      b.path(draw('dots', { cols: 9, size: 0.5, fade: 0 }), 980, 300, 1.5, { fill: '#1B1B3A', name: 'Dots' });
      b.text('Open\nStudio', 90, 1090, 1060, { size: 250, font: 'DM Serif Display', fill: '#1B1B3A', lineHeight: 0.9 });
      b.line(96, 1590, 1144, 1590, '#1B1B3A', 4);
      b.text('Saturday 6 June\n11 till 5', 96, 1614, 520, { size: 42, font: SANS, weight: 700, fill: '#1B1B3A', lineHeight: 1.25 });
      b.text('Unit 4, Canal Yard\nPrints, zines and coffee', 624, 1614, 520, { size: 42, font: SANS, fill: '#1B1B3A', align: 'right', lineHeight: 1.25 });
    },
  },
  {
    id: 'film-night',
    name: 'Film night',
    kind: 'Posters',
    tag: 'Poster',
    w: 1587,
    h: 2245,
    build(b) {
      b.background('#0B1437');
      b.path(draw('burst', { n: 36, inner: 0.16, width: 0.42 }), 793.5, 900, 9.4, { fill: '#1F3C88', name: 'Rays' });
      b.circle(793.5, 900, 300, { fill: '#F2B134', name: 'Moon' });
      b.circle(900, 820, 250, { fill: '#0B1437', name: 'Shadow' });
      b.text('ROOFTOP CINEMA', 193, 150, 1200, { size: 40, font: SANS, weight: 700, fill: '#F2B134', align: 'center', spacing: 620 });
      b.text('Films After Dark', 93, 1520, 1400, { size: 166, font: 'Playfair Display', italic: true, weight: 700, fill: '#FFF6DE', align: 'center' });
      b.text('Every Thursday in August. Bring a blanket.', 193, 1780, 1200, { size: 54, font: SERIF, fill: '#FFF6DE', align: 'center', opacity: 0.9 });
      b.rect(543, 1930, 500, 96, { ...outline('#F2B134', 3), rx: 48, ry: 48, name: 'Pill' });
      b.text('Gates open at 8', 543, 1958, 500, { size: 36, font: SANS, weight: 700, fill: '#F2B134', align: 'center' });
    },
  },

  // ───────────────────────── Social ─────────────────────────
  {
    id: 'insta-quote',
    name: 'Quote card',
    kind: 'Social',
    tag: 'Instagram post',
    w: 1080,
    h: 1080,
    build(b) {
      b.background(PAPER);
      b.rect(48, 48, 984, 984, { ...outline(GOLD, 2), name: 'Frame' });
      b.text('“', 440, 96, 200, { size: 260, font: SERIF, weight: 700, fill: GOLD, align: 'center' });
      b.text('Have nothing in your house that you do not know to be useful, or believe to be beautiful.', 130, 330, 820, { size: 72, font: SERIF, italic: true, fill: VELVET, align: 'center', lineHeight: 1.1 });
      b.path(SPARK, 540, 820, 0.36, { fill: GOLD, name: 'Sparkle' });
      b.text('WILLIAM MORRIS, 1880', 140, 890, 800, { size: 24, font: SANS, weight: 700, fill: WINE, align: 'center', spacing: 420 });
    },
  },
  {
    id: 'insta-sale',
    name: 'Bold sale',
    kind: 'Social',
    tag: 'Instagram post',
    w: 1080,
    h: 1080,
    build(b) {
      b.background('#F4E9DA');
      b.circle(900, 170, 260, { fill: '#E7B8A4', name: 'Blush circle' });
      b.circle(1000, 1010, 230, { fill: WINE, name: 'Wine circle' });
      b.rect(90, 150, 330, 58, { fill: INK, rx: 29, ry: 29, name: 'Tag' });
      b.text('THURSDAY TO SUNDAY', 90, 167, 330, { size: 20, font: SANS, weight: 700, fill: '#F4E9DA', align: 'center', spacing: 200 });
      b.text('END OF\nSEASON', 86, 270, 900, { size: 220, font: 'Anton', fill: INK, lineHeight: 0.95 });
      b.text('everything', 96, 722, 400, { size: 54, font: SERIF, italic: true, fill: WINE });
      b.text('40% OFF', 90, 800, 700, { size: 150, font: 'Anton', fill: WINE });
      b.text('In the shop and online', 96, 985, 520, { size: 30, font: SANS, weight: 700, fill: INK });
    },
  },
  {
    id: 'insta-tip',
    name: 'Numbered tip',
    kind: 'Social',
    tag: 'Instagram portrait',
    w: 1080,
    h: 1350,
    build(b) {
      b.background('#232B18');
      b.text('01', 70, 40, 700, { size: 520, font: 'DM Serif Display', fill: '#8A8F4E', opacity: 0.55 });
      b.text('SMALL RULES FOR BETTER LAYOUTS', 86, 620, 900, { size: 24, font: SANS, weight: 700, fill: '#D8C99B', spacing: 380 });
      b.text('Leave more empty space than feels comfortable.', 80, 680, 920, { size: 104, font: SERIF, weight: 700, fill: '#F6F1E1', lineHeight: 1.02 });
      b.text('If the page looks a bit bare, you are probably nearly there.', 86, 1040, 760, { size: 36, font: SANS, fill: '#F6F1E1', opacity: 0.8, lineHeight: 1.4 });
      b.line(86, 1230, 994, 1230, '#8A8F4E', 2);
      b.text('@yourstudio', 86, 1256, 500, { size: 28, font: SANS, weight: 700, fill: '#D8C99B' });
      b.text('1 of 5  →', 594, 1256, 400, { size: 28, font: SANS, weight: 700, fill: '#D8C99B', align: 'right' });
    },
  },
  {
    id: 'story-launch',
    name: 'Product story',
    kind: 'Social',
    tag: 'Instagram story',
    w: 1080,
    h: 1920,
    build(b) {
      b.background(makeGradient({ stops: [VELVET, '#6A3A7C', '#E08A6A'], angle: 165 }));
      b.circle(540, 760, 330, { ...outline('rgba(255,243,230,0.55)', 3), name: 'Ring' });
      b.circle(540, 760, 250, { fill: 'rgba(255,243,230,0.12)', name: 'Glow' });
      b.path(draw('flower', { n: 8, depth: 0.6, point: 1.3 }), 540, 760, 1.5, { fill: IVORY, name: 'Flower' });
      b.text('NEW THIS WEEK', 140, 300, 800, { size: 36, font: SANS, weight: 700, fill: IVORY, align: 'center', spacing: 520 });
      b.text('Fig & Smoke', 60, 1190, 960, { size: 190, font: SERIF, italic: true, weight: 700, fill: IVORY, align: 'center' });
      b.text('A candle, 220 g. Poured by hand, forty at a time.', 190, 1450, 700, { size: 44, font: SANS, fill: IVORY, align: 'center', opacity: 0.9, lineHeight: 1.3 });
      b.rect(340, 1650, 400, 96, { fill: IVORY, rx: 48, ry: 48, name: 'Button' });
      b.text('Tap to shop', 340, 1678, 400, { size: 36, font: SANS, weight: 700, fill: VELVET, align: 'center' });
    },
  },
  {
    id: 'story-recipe',
    name: 'Recipe story',
    kind: 'Social',
    tag: 'Instagram story',
    w: 1080,
    h: 1920,
    build(b) {
      b.background('#FBF0E2');
      b.path(draw('arches', { count: 6, legs: 0.5 }), 540, 520, 3.4, { ...lines('#D9773F', 10), name: 'Arches' });
      b.circle(540, 640, 96, { fill: '#9A3B24', name: 'Cup' });
      b.text('SUNDAY RECIPE', 140, 150, 800, { size: 30, font: SANS, weight: 700, fill: '#9A3B24', align: 'center', spacing: 520 });
      b.text('Cardamom\nCoffee', 90, 920, 900, { size: 170, font: 'Playfair Display', weight: 700, fill: '#3A1710', align: 'center', lineHeight: 0.98 });
      const steps = ['Crush six cardamom pods.', 'Simmer with two cups of water for five minutes.', 'Add three spoons of coffee. Do not stir.', 'Let it rise once, pour slowly.'];
      steps.forEach((step, i) => {
        const y = 1330 + i * 112;
        b.circle(150, y + 30, 32, { fill: '#D9773F', name: 'Step' });
        b.text(`${i + 1}`, 118, y + 8, 64, { size: 36, font: SANS, weight: 700, fill: '#FBF0E2', align: 'center' });
        b.text(step, 220, y + 8, 720, { size: 34, font: SANS, fill: '#3A1710', lineHeight: 1.2 });
      });
    },
  },
  {
    id: 'podcast-cover',
    name: 'Podcast cover',
    kind: 'Social',
    tag: 'Square cover',
    w: 1400,
    h: 1400,
    build(b) {
      b.background('#0F2A1D');
      b.path(draw('guilloche', { lobes: 12, amp: 0.36, passes: 6 }), 700, 560, 4.6, { ...lines('#D6C36A', 3), name: 'Guilloche' });
      b.circle(700, 560, 150, { fill: '#D6C36A', name: 'Dial' });
      b.text('12', 550, 478, 300, { size: 150, font: 'DM Serif Display', fill: '#0F2A1D', align: 'center' });
      b.text('Slow Radio', 100, 1040, 1200, { size: 200, font: 'DM Serif Display', fill: '#F3EFD9', align: 'center' });
      b.text('CONVERSATIONS THAT TAKE THEIR TIME', 100, 1270, 1200, { size: 30, font: SANS, weight: 700, fill: '#D6C36A', align: 'center', spacing: 420 });
    },
  },
  {
    id: 'yt-thumb',
    name: 'Video thumbnail',
    kind: 'Social',
    tag: 'YouTube thumbnail',
    w: 1280,
    h: 720,
    build(b) {
      b.background(makeGradient({ stops: ['#1A060D', '#641C34'], angle: 110 }));
      b.circle(1010, 360, 280, { fill: GOLD, name: 'Sun' });
      b.circle(1010, 360, 340, { ...outline('rgba(205,170,125,0.5)', 4), name: 'Ring' });
      b.path('M 0 0 L 100 58 L 0 116 Z', 1030, 360, 1.9, { fill: VELVET, name: 'Play' });
      b.rect(70, 80, 290, 62, { fill: IVORY, rx: 10, ry: 10, name: 'Tag' });
      b.text('DESIGN DIARY', 70, 97, 290, { size: 26, font: SANS, weight: 700, fill: VELVET, align: 'center', spacing: 200 });
      b.text('I REDREW\nOUR LOGO\n30 TIMES', 64, 180, 700, { size: 150, font: 'Anton', fill: IVORY, lineHeight: 0.98 });
    },
  },
  {
    id: 'profile-banner',
    name: 'Profile banner',
    kind: 'Social',
    tag: 'Banner',
    w: 1640,
    h: 924,
    build(b) {
      b.background('#0B2B3A');
      b.path(draw('waves', { lines: 12, amp: 16, freq: 2.2, drift: 0.09 }), 1180, 462, 5.6, { ...lines('#5FB5A6', 4), name: 'Waves' });
      b.rect(0, 0, 760, 924, { fill: makeGradient({ stops: [{ color: '#0B2B3A', offset: 0.55 }, { color: 'rgba(11,43,58,0)', offset: 1 }], angle: 90 }), name: 'Fade' });
      b.text('Rami Khoury', 110, 300, 900, { size: 132, font: SERIF, weight: 700, fill: '#F2FBF6' });
      b.text('Product designer. Currently making forms less annoying.', 114, 470, 640, { size: 40, font: SANS, fill: '#BFE3D0', lineHeight: 1.35 });
      b.line(114, 640, 254, 640, '#5FB5A6', 4);
      b.text('rami@example.com', 114, 670, 600, { size: 30, font: SANS, weight: 700, fill: '#F2FBF6' });
    },
  },

  // ───────────────────────── Slides ─────────────────────────
  {
    id: 'deck-title',
    name: 'Title slide',
    kind: 'Slides',
    tag: 'Presentation',
    w: 1920,
    h: 1080,
    build(b) {
      b.background(IVORY);
      b.rect(0, 0, 760, 1080, { fill: VELVET, name: 'Panel' });
      b.path(ARCH, 380, 560, 4.6, { ...outline(GOLD, 4), name: 'Arch' });
      b.path(ARCH, 380, 590, 3.7, { ...outline('rgba(205,170,125,0.5)', 2), name: 'Inner arch' });
      b.text('خ', 230, 420, 300, { size: 260, font: 'Aref Ruqaa', weight: 700, fill: GOLD, align: 'center', rtl: true });
      b.text('SPRING REVIEW · 2027', 880, 250, 900, { size: 26, font: SANS, weight: 700, fill: WINE, spacing: 420 });
      b.text('What we learned\nfrom 400 orders', 876, 320, 960, { size: 124, font: SERIF, weight: 700, fill: INK, lineHeight: 1.0 });
      b.line(880, 640, 1080, 640, GOLD, 4);
      b.text('What sold, what came back, and what we should quietly stop making.', 880, 690, 820, { size: 36, font: SANS, fill: '#4A3038', lineHeight: 1.4 });
      b.text('Layla Haddad · 9 April', 880, 940, 800, { size: 28, font: SANS, weight: 700, fill: INK });
    },
  },
  {
    id: 'deck-stats',
    name: 'Three numbers',
    kind: 'Slides',
    tag: 'Presentation',
    w: 1920,
    h: 1080,
    build(b) {
      b.background(INK);
      b.text('THE QUARTER', 120, 110, 800, { size: 26, font: SANS, weight: 700, fill: GOLD, spacing: 520 });
      b.text('Three numbers worth knowing', 116, 160, 1500, { size: 104, font: SERIF, weight: 700, fill: IVORY });
      const cards: [string, string, string][] = [
        ['412', 'orders shipped', WINE],
        ['9%', 'came back', '#3A0F1F'],
        ['2.4', 'days, door to door', WINE],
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
    id: 'deck-agenda',
    name: 'Agenda',
    kind: 'Slides',
    tag: 'Presentation',
    w: 1920,
    h: 1080,
    build(b) {
      b.background('#F6F1E1');
      b.path(draw('rosette', { n: 10, skip: 3, rings: 2 }), 400, 770, 2.5, { ...lines('#8A8F4E', 3), opacity: 0.5, name: 'Rosette' });
      b.text('Today', 120, 120, 700, { size: 220, font: 'DM Serif Display', fill: '#232B18' });
      b.text('One hour. We leave with a decision.', 128, 400, 560, { size: 34, font: SANS, fill: '#44502E', lineHeight: 1.35 });
      const rows: [string, string][] = [
        ['Where we are', '10 min'],
        ['What customers told us', '15 min'],
        ['Two ways forward', '20 min'],
        ['Decide', '15 min'],
      ];
      rows.forEach(([title, time], i) => {
        const y = 170 + i * 200;
        b.text(`0${i + 1}`, 860, y, 140, { size: 80, font: 'DM Serif Display', fill: '#8A8F4E' });
        b.text(title, 1010, y + 10, 640, { size: 60, font: SERIF, weight: 700, fill: '#232B18' });
        b.text(time, 1540, y + 32, 260, { size: 30, font: SANS, weight: 700, fill: '#44502E', align: 'right' });
        b.line(860, y + 130, 1800, y + 130, '#D8C99B', 2);
      });
    },
  },
  {
    id: 'deck-chart',
    name: 'Chart slide',
    kind: 'Slides',
    tag: 'Presentation',
    w: 1920,
    h: 1080,
    build(b) {
      b.background('#FFFFFF');
      b.text('ORDERS BY MONTH', 120, 100, 900, { size: 26, font: SANS, weight: 700, fill: '#D6331F', spacing: 460 });
      b.text('March was the first month wholesale beat the shop.', 116, 150, 1200, { size: 78, font: SERIF, weight: 700, fill: '#111111', lineHeight: 1.04 });
      const data: [string, number][] = [['Oct', 46], ['Nov', 58], ['Dec', 92], ['Jan', 51], ['Feb', 63], ['Mar', 104]];
      data.forEach(([label, v], i) => {
        const x = 150 + i * 190;
        const h = v * 4.6;
        b.rect(x, 940 - h, 120, h, { fill: i === 5 ? '#D6331F' : '#CFC8B8', rx: 8, ry: 8, name: `Bar ${label}` });
        b.text(`${v}`, x - 20, 940 - h - 50, 160, { size: 30, font: SANS, weight: 700, fill: '#111111', align: 'center' });
        b.text(label, x - 20, 960, 160, { size: 28, font: SANS, fill: '#444444', align: 'center' });
      });
      b.line(120, 940, 1300, 940, '#111111', 3);
      b.rect(1400, 470, 400, 470, { fill: '#F3EFE4', rx: 24, ry: 24, name: 'Note' });
      b.text('Why', 1440, 510, 320, { size: 54, font: SERIF, weight: 700, fill: '#111111' });
      b.text('Two cafés reordered, and the spring box went out a fortnight early.', 1440, 600, 320, { size: 30, font: SANS, fill: '#444444', lineHeight: 1.45 });
    },
  },
  {
    id: 'deck-quote',
    name: 'Customer quote',
    kind: 'Slides',
    tag: 'Presentation',
    w: 1920,
    h: 1080,
    build(b) {
      b.background(makeGradient({ stops: ['#241B3A', '#5B4B8A'], angle: 135 }));
      b.text('“', 120, 60, 300, { size: 420, font: 'DM Serif Display', fill: '#A78BD0' });
      b.text('It arrived in two days and the box was nicer than the thing I ordered from somewhere else.', 200, 330, 1500, { size: 94, font: SERIF, italic: true, fill: '#FBF4FB', lineHeight: 1.1 });
      b.line(206, 800, 366, 800, '#E3C9E8', 4);
      b.text('A customer in Leeds, February', 206, 836, 1000, { size: 34, font: SANS, weight: 700, fill: '#E3C9E8' });
    },
  },

  // ───────────────────────── Print ─────────────────────────
  {
    id: 'invitation',
    name: 'Wedding invitation',
    kind: 'Print',
    tag: 'Document',
    w: 1240,
    h: 1754,
    build(b) {
      b.background(makeGradient({ stops: ['#0F3D33', '#0A2A24'], angle: 180 }));
      b.rect(60, 60, 1120, 1634, { ...outline('rgba(205,170,125,0.7)', 3), name: 'Border' });
      b.path(OGEE, 620, 700, 8.4, { ...outline(GOLD, 4), name: 'Arch' });
      b.text('TOGETHER WITH THEIR FAMILIES', 220, 150, 800, { size: 26, font: SANS, weight: 700, fill: GOLD, align: 'center', spacing: 460 });
      b.text('Mariam\n& Yusuf', 170, 480, 900, { size: 150, font: SERIF, italic: true, weight: 700, fill: IVORY, align: 'center', lineHeight: 1.0 });
      b.path(SPARK, 620, 900, 0.5, { fill: GOLD, name: 'Sparkle' });
      b.text('invite you to their wedding', 170, 960, 900, { size: 40, font: SERIF, italic: true, fill: IVORY, align: 'center', opacity: 0.85 });
      b.text('Saturday 14 June 2027\nat four in the afternoon', 170, 1200, 900, { size: 54, font: SERIF, fill: IVORY, align: 'center', lineHeight: 1.3 });
      b.line(520, 1390, 720, 1390, GOLD, 3);
      b.text('The Glasshouse, Kew\nDinner and dancing to follow · Reply by 1 May', 170, 1430, 900, { size: 32, font: SANS, fill: IVORY, align: 'center', lineHeight: 1.6, opacity: 0.85 });
    },
  },
  {
    id: 'certificate',
    name: 'Certificate',
    kind: 'Print',
    tag: 'Document',
    w: 1754,
    h: 1240,
    build(b) {
      b.background(PAPER);
      b.rect(50, 50, 1654, 1140, { ...outline(GOLD, 6), name: 'Outer border' });
      b.rect(76, 76, 1602, 1088, { ...outline('rgba(156,122,78,0.6)', 2), name: 'Inner border' });
      b.text('CERTIFICATE OF COMPLETION', 277, 170, 1200, { size: 34, font: SANS, weight: 700, fill: WINE, align: 'center', spacing: 520 });
      b.text('awarded to', 277, 270, 1200, { size: 40, font: SERIF, italic: true, fill: '#5B4A50', align: 'center' });
      b.text('Noor Al-Rashid', 177, 330, 1400, { size: 190, font: 'Great Vibes', fill: INK, align: 'center' });
      b.line(527, 600, 1227, 600, GOLD, 3);
      b.text('for finishing the twelve-week course in hand lettering, final project included.', 377, 640, 1000, { size: 34, font: SERIF, fill: '#4A3038', align: 'center', lineHeight: 1.35 });
      b.path(draw('seal', { n: 22, depth: 0.07 }), 877, 930, 1.05, { fill: GOLD, name: 'Seal' });
      b.path(draw('star', { n: 8, inner: 0.766 }), 877, 930, 0.42, { fill: PAPER, name: 'Seal star' });
      b.line(240, 1040, 580, 1040, INK, 2);
      b.text('Date', 240, 1054, 340, { size: 24, font: SANS, fill: '#5B4A50', align: 'center' });
      b.line(1174, 1040, 1514, 1040, INK, 2);
      b.text('Course tutor', 1174, 1054, 340, { size: 24, font: SANS, fill: '#5B4A50', align: 'center' });
    },
  },
  {
    id: 'cafe-menu',
    name: 'Café menu',
    kind: 'Print',
    tag: 'Document',
    w: 1240,
    h: 1754,
    build(b) {
      b.background('#FBF0E2');
      b.rect(50, 50, 1140, 1654, { ...outline('#9A3B24', 3), name: 'Border' });
      b.path(draw('mandala', { n: 12, layers: 2, bulge: 1 }), 620, 190, 0.9, { ...lines('#D9773F', 3), name: 'Mark' });
      b.text('Qahwa', 120, 300, 1000, { size: 190, font: 'Playfair Display', italic: true, weight: 700, fill: '#3A1710', align: 'center' });
      b.text('COFFEE AND SMALL PLATES', 120, 530, 1000, { size: 26, font: SANS, weight: 700, fill: '#9A3B24', align: 'center', spacing: 520 });
      const section = (title: string, y: number, items: [string, string][]) => {
        b.text(title, 150, y, 600, { size: 64, font: SERIF, weight: 700, fill: '#9A3B24' });
        b.line(150, y + 92, 1090, y + 92, '#D9773F', 2);
        items.forEach(([name, price], i) => {
          const row = y + 120 + i * 82;
          b.text(name, 150, row, 760, { size: 38, font: SANS, fill: '#3A1710' });
          b.text(price, 930, row, 160, { size: 38, font: SANS, weight: 700, fill: '#3A1710', align: 'right' });
        });
      };
      section('To drink', 650, [['Cardamom coffee', '3.5'], ['Flat white', '3.2'], ['Iced hibiscus', '3.8'], ['Mint tea, a proper pot', '4']]);
      section('To eat', 1130, [['Labneh, olive oil, za’atar', '5.5'], ['Halloumi and honey', '6.5'], ['Date and tahini toast', '4.5'], ['Orange cake', '4']]);
      b.text('Open eight till four. Closed on Mondays.', 120, 1610, 1000, { size: 30, font: SERIF, italic: true, fill: '#9A3B24', align: 'center' });
    },
  },
  {
    id: 'ticket',
    name: 'Event ticket',
    kind: 'Print',
    tag: 'Ticket',
    w: 1800,
    h: 700,
    build(b) {
      b.background('');
      b.path(TICKET, 900, 350, 18, { fill: '#F5E9D0', name: 'Ticket' });
      b.path('M 0 0 L 460 0 L 460 700 L 0 700 L 0 414 A 72 72 0 0 0 0 270 Z', 230, 350, 1, { fill: '#C0392B', name: 'Stub' });
      b.line(460, 40, 460, 660, '#F5E9D0', 4, { strokeDashArray: [14, 14] });
      b.text('ADMIT\nONE', 40, 190, 380, { size: 130, font: 'Anton', fill: '#F5E9D0', align: 'center', lineHeight: 0.98 });
      b.text('No. 0412', 40, 520, 380, { size: 34, font: 'JetBrains Mono', fill: '#F5E9D0', align: 'center' });
      b.text('MIDNIGHT CINEMA PRESENTS', 540, 90, 900, { size: 26, font: SANS, weight: 700, fill: '#C0392B', spacing: 420 });
      b.text('Cléo from 5 to 7', 536, 140, 1200, { size: 140, font: 'Playfair Display', italic: true, weight: 700, fill: '#0C1026' });
      b.line(540, 360, 1700, 360, '#0C1026', 3);
      const cols: [string, string][] = [['DATE', 'Sat 12 Dec'], ['TIME', '23:30'], ['SCREEN', 'Two'], ['SEAT', 'F 14']];
      cols.forEach(([k, v], i) => {
        const x = 540 + i * 295;
        b.text(k, x, 400, 280, { size: 22, font: SANS, weight: 700, fill: '#C0392B', spacing: 300 });
        b.text(v, x, 440, 280, { size: 56, font: SERIF, weight: 700, fill: '#0C1026' });
      });
      b.text('Shown on 35mm. Latecomers are let in quietly.', 540, 570, 1100, { size: 30, font: SANS, fill: '#27306B' });
    },
  },
  {
    id: 'jar-label',
    name: 'Jar label',
    kind: 'Print',
    tag: 'Round label',
    w: 1200,
    h: 1200,
    build(b) {
      b.background('');
      b.path(draw('seal', { n: 36, depth: 0.045 }), 600, 600, 5.9, { fill: '#D9773F', name: 'Seal' });
      b.circle(600, 600, 505, { ...outline('#FBF0E2', 4), name: 'Ring' });
      b.circle(600, 600, 330, { fill: '#FBF0E2', name: 'Centre' });
      b.text('SMALL BATCH · MADE IN OUR KITCHEN', 100, 166, 1000, { size: 44, font: SANS, weight: 700, fill: '#FBF0E2', align: 'center', spacing: 260, curve: 47.87 });
      b.text('NO PECTIN · NO HURRY', 100, 812, 1000, { size: 44, font: SANS, weight: 700, fill: '#FBF0E2', align: 'center', spacing: 260, curve: -29.07 });
      b.text('Apricot\nJam', 300, 440, 600, { size: 150, font: 'Playfair Display', italic: true, weight: 700, fill: '#9A3B24', align: 'center', lineHeight: 0.95 });
      b.text('340 g · SUMMER 2027', 300, 780, 600, { size: 28, font: SANS, weight: 700, fill: '#3A1710', align: 'center', spacing: 300 });
    },
  },

  // ───────────────────────── Cards ─────────────────────────
  {
    id: 'business-card',
    name: 'Business card',
    kind: 'Cards',
    tag: 'Business card',
    w: 1050,
    h: 600,
    build(b) {
      b.background(VELVET);
      b.rect(30, 30, 990, 540, { ...outline('rgba(205,170,125,0.6)', 2), name: 'Border' });
      b.text('خ', 80, 150, 240, { size: 230, font: 'Aref Ruqaa', weight: 700, fill: GOLD, align: 'center', rtl: true });
      b.line(370, 130, 370, 470, 'rgba(205,170,125,0.6)', 2);
      b.text('Layla Haddad', 420, 150, 560, { size: 64, font: SERIF, weight: 700, fill: IVORY });
      b.text('LETTERING AND IDENTITY', 422, 236, 560, { size: 20, font: SANS, weight: 700, fill: GOLD, spacing: 380 });
      b.text('layla@example.com\n020 7946 0123\nhaddad.example', 422, 320, 560, { size: 26, font: SANS, fill: IVORY, lineHeight: 1.6, opacity: 0.9 });
    },
  },
  {
    id: 'eid-card',
    name: 'Eid card',
    kind: 'Cards',
    tag: 'Greeting card',
    w: 1080,
    h: 1350,
    build(b) {
      b.background(makeGradient({ stops: ['#1F3C88', '#0B1437'], angle: 180 }));
      b.path(draw('lattice', { cells: 5, core: 0.4 }), 540, 400, 5.3, { ...lines('rgba(242,177,52,0.28)', 2), name: 'Lattice' });
      b.rect(0, 420, 1080, 930, { fill: makeGradient({ stops: [{ color: 'rgba(11,20,55,0)', offset: 0 }, { color: '#0B1437', offset: 0.42 }], angle: 180 }), name: 'Fade' });
      b.path(draw('crescent', { phase: 0.34, tilt: -35 }), 540, 400, 1.5, { fill: '#F2B134', name: 'Crescent' });
      b.path(draw('star', { n: 5, inner: 0.4 }), 610, 370, 0.3, { fill: '#F2B134', name: 'Star' });
      b.text('عيد مبارك', 140, 650, 800, { size: 210, font: 'Aref Ruqaa', weight: 700, fill: '#F2B134', align: 'center', rtl: true });
      b.text('Eid Mubarak', 140, 950, 800, { size: 96, font: SERIF, italic: true, weight: 700, fill: '#FFF6DE', align: 'center' });
      b.line(470, 1100, 610, 1100, '#F2B134', 3);
      b.text('From our table to yours', 140, 1140, 800, { size: 38, font: SANS, fill: '#FFF6DE', align: 'center', opacity: 0.85 });
    },
  },
  {
    id: 'thank-you',
    name: 'Thank-you card',
    kind: 'Cards',
    tag: 'Postcard',
    w: 1500,
    h: 1050,
    build(b) {
      b.background('#FFF9EC');
      b.path(draw('blob', { n: 7, wobble: 0.3 }, 14), 1180, 250, 3.2, { fill: '#FCE38A', name: 'Sun' });
      b.path(draw('blob', { n: 6, wobble: 0.36 }, 31), 240, 880, 3.4, { fill: '#F8A978', name: 'Peach' });
      b.path(draw('scribble', { loops: 3, mess: 0.2, squash: 0.42 }, 9), 750, 470, 4.6, { ...lines('#E0608A', 6), name: 'Scribble' });
      b.text('Thank you', 150, 330, 1200, { size: 250, font: 'Pacifico', fill: '#5B2A4E', align: 'center' });
      b.text('for coming all that way, and for bringing the cake.', 350, 700, 800, { size: 44, font: SANS, fill: '#5B2A4E', align: 'center', lineHeight: 1.35 });
    },
  },
  {
    id: 'monogram',
    name: 'Shop mark',
    kind: 'Cards',
    tag: 'Logo',
    w: 1000,
    h: 1000,
    build(b) {
      b.background('#F3EFE4');
      b.circle(500, 500, 400, { ...outline('#111111', 6), name: 'Outer ring' });
      b.circle(500, 500, 270, { ...outline('#111111', 3), name: 'Inner ring' });
      b.path(draw('rosette', { n: 8, skip: 3, rings: 1 }), 500, 500, 2.3, { ...lines('#D6331F', 5), name: 'Rosette' });
      b.text('K', 400, 380, 200, { size: 220, font: 'DM Serif Display', fill: '#111111', align: 'center' });
      b.text('KHOURY AND DAUGHTERS', 100, 130, 800, { size: 46, font: SANS, weight: 700, fill: '#111111', align: 'center', spacing: 240, curve: 39.11 });
      b.text('BOOKBINDERS · SINCE 1987', 100, 602, 800, { size: 40, font: SANS, weight: 700, fill: '#111111', align: 'center', spacing: 240, curve: -37.09 });
    },
  },

  // ───────────────────────── Web ─────────────────────────
  {
    id: 'web-hero',
    name: 'Shop landing page',
    kind: 'Web',
    tag: 'Web page',
    w: 1440,
    h: 900,
    build(b) {
      b.background(PAPER);
      b.text('Maison Aurore', 80, 44, 400, { size: 34, font: SERIF, weight: 700, fill: INK });
      ['The six', 'How it’s made', 'Journal'].forEach((t, i) => b.text(t, 720 + i * 160, 52, 160, { size: 18, font: SANS, weight: 700, fill: '#5B4A50' }));
      b.rect(1220, 36, 140, 48, { fill: INK, rx: 24, ry: 24, name: 'Nav button' });
      b.text('Basket', 1220, 49, 140, { size: 18, font: SANS, weight: 700, fill: IVORY, align: 'center' });
      b.line(80, 110, 1360, 110, '#E5DBCB', 2);
      b.text('AUTUMN, BATCH NO. 7', 80, 220, 600, { size: 18, font: SANS, weight: 700, fill: '#9C7A4E', spacing: 420 });
      b.text('Perfume,\nmade slowly.', 76, 262, 720, { size: 110, font: SERIF, weight: 700, fill: INK, lineHeight: 1.0 });
      b.text('Six fragrances, mixed in Grasse two hundred bottles at a time. When one sells out it is gone until next season.', 80, 520, 580, { size: 22, font: SANS, fill: '#5B4A50', lineHeight: 1.5 });
      b.rect(80, 660, 200, 64, { fill: WINE, rx: 32, ry: 32, name: 'Primary button' });
      b.text('See the six', 80, 680, 200, { size: 18, font: SANS, weight: 700, fill: IVORY, align: 'center' });
      b.rect(300, 660, 230, 64, { ...outline(INK, 2), rx: 32, ry: 32, name: 'Secondary button' });
      b.text('How we make it', 300, 680, 230, { size: 18, font: SANS, weight: 700, fill: INK, align: 'center' });
      b.rect(860, 180, 500, 620, { fill: makeGradient({ stops: ['#E7B8A4', '#C2557A', WINE], angle: 160 }), rx: 250, ry: 250, name: 'Hero image' });
      b.path(SPARK, 1110, 490, 1.5, { fill: IVORY, name: 'Sparkle' });
      b.rect(770, 640, 300, 110, { fill: '#FFFFFF', rx: 20, ry: 20, stroke: '#E5DBCB', strokeWidth: 2, name: 'Review card' });
      b.text('★★★★★', 794, 660, 260, { size: 22, font: SANS, fill: GOLD });
      b.text('“Smells like rain on warm stone.”', 794, 696, 264, { size: 17, font: SERIF, italic: true, fill: INK });
    },
  },
  {
    id: 'web-pricing',
    name: 'Pricing section',
    kind: 'Web',
    tag: 'Web page',
    w: 1440,
    h: 900,
    build(b) {
      b.background('#F2FBF6');
      b.text('Three plans. Cancel whenever.', 220, 80, 1000, { size: 64, font: SERIF, weight: 700, fill: '#0B2B3A', align: 'center' });
      b.text('Every plan includes the weekly box and free delivery.', 320, 172, 800, { size: 22, font: SANS, fill: '#136F78', align: 'center' });
      const plans: [string, string, string[], boolean][] = [
        ['Solo', '18', ['One box a week', 'Feeds one, generously', 'Skip any week'], false],
        ['Pair', '32', ['One bigger box a week', 'Feeds two', 'Skip any week', 'Recipe cards'], true],
        ['Table', '58', ['Two boxes a week', 'Feeds four or five', 'Skip any week', 'Recipe cards'], false],
      ];
      plans.forEach(([name, price, items, hot], i) => {
        const x = 150 + i * 390;
        b.rect(x, 270, 360, 540, { fill: hot ? '#0B2B3A' : '#FFFFFF', rx: 28, ry: 28, stroke: hot ? '#0B2B3A' : '#BFE3D0', strokeWidth: 2, name: `${name} card` });
        const ink = hot ? '#F2FBF6' : '#0B2B3A';
        b.text(name, x + 40, 310, 280, { size: 30, font: SANS, weight: 700, fill: hot ? '#5FB5A6' : '#136F78' });
        b.text(`£${price}`, x + 36, 360, 280, { size: 96, font: SERIF, weight: 700, fill: ink });
        b.text('a week', x + 40, 480, 280, { size: 20, font: SANS, fill: ink, opacity: 0.7 });
        items.forEach((item, k) => b.text(`·  ${item}`, x + 40, 540 + k * 40, 290, { size: 20, font: SANS, fill: ink }));
        b.rect(x + 40, 716, 280, 56, { fill: hot ? '#5FB5A6' : '#0B2B3A', rx: 28, ry: 28, name: 'Button' });
        b.text('Choose', x + 40, 732, 280, { size: 18, font: SANS, weight: 700, fill: hot ? '#0B2B3A' : '#F2FBF6', align: 'center' });
      });
    },
  },

  // ───────────────────────── Science ─────────────────────────
  {
    id: 'science-figure',
    name: 'Labelled figure',
    kind: 'Science',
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
    id: 'science-method',
    name: 'Method steps',
    kind: 'Science',
    tag: 'Scientific figure',
    w: 1600,
    h: 1200,
    build(b) {
      b.background('#FFFFFF');
      b.text('Figure 2', 100, 80, 400, { size: 30, font: SANS, weight: 700, fill: '#3B82C4', spacing: 200 });
      b.text('Plate count method', 100, 126, 1200, { size: 72, font: SERIF, weight: 700, fill: '#0B1437' });
      b.line(100, 232, 1500, 232, '#D9D2C7', 2);
      const steps: [string, string][] = [
        ['Collect', '100 mL of water in a sterile bottle'],
        ['Filter', 'through a 0.45 µm membrane'],
        ['Incubate', 'on agar at 37 °C for 24 h'],
        ['Count', 'colonies, reported per 100 mL'],
      ];
      steps.forEach(([title, note], i) => {
        const x = 230 + i * 380;
        b.circle(x, 560, 120, { fill: i === 3 ? '#1F3C88' : '#EAF2FB', stroke: '#1F3C88', strokeWidth: 4, name: `Step ${i + 1}` });
        b.text(`${i + 1}`, x - 80, 496, 160, { size: 110, font: SERIF, weight: 700, fill: i === 3 ? '#FFFFFF' : '#1F3C88', align: 'center' });
        if (i < 3) b.path('M 0 0 L 110 0 M 84 -22 L 112 0 L 84 22', x + 190, 560, 1, { ...lines('#3B82C4', 6), name: 'Arrow' });
        b.text(title, x - 150, 730, 300, { size: 44, font: SANS, weight: 700, fill: '#0B1437', align: 'center' });
        b.text(note, x - 150, 794, 300, { size: 26, font: SANS, fill: '#5B5560', align: 'center', lineHeight: 1.35 });
      });
      b.rect(100, 980, 1400, 120, { fill: '#F6F1E1', rx: 16, ry: 16, name: 'Note' });
      b.text('Run each sample in triplicate. Plates with fewer than 20 or more than 200 colonies are not counted.', 140, 1016, 1320, { size: 28, font: SERIF, italic: true, fill: '#3B2A30', lineHeight: 1.3 });
    },
  },
];

/** Older links to the editor named a discipline rather than a template. */
export const DISCIPLINE_TEMPLATE: Record<string, string> = {
  graphic: 'atelier-poster',
  motion: 'yt-thumb',
  science: 'science-figure',
  web: 'web-hero',
};
