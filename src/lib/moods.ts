/** Five-colour moods. "Recolour page" maps a page's own colours onto one of these, dark to light. */
export interface Mood {
  name: string;
  colors: string[];
}

export const MOODS: Mood[] = [
  { name: 'Velvet & gold', colors: ['#1A060D', '#641C34', '#9C7A4E', '#CDAA7D', '#FFF3E6'] },
  { name: 'Ink & paper', colors: ['#14110F', '#3D3832', '#8C8377', '#D9CFC1', '#FBF7F0'] },
  { name: 'Riso club', colors: ['#1B1B3A', '#2D5BFF', '#FF5C8A', '#FFD23F', '#FFF8E7'] },
  { name: 'Olive grove', colors: ['#232B18', '#44502E', '#8A8F4E', '#D8C99B', '#F6F1E1'] },
  { name: 'Sea glass', colors: ['#0B2B3A', '#136F78', '#5FB5A6', '#BFE3D0', '#F2FBF6'] },
  { name: 'Terracotta', colors: ['#3A1710', '#9A3B24', '#D9773F', '#F0C59A', '#FBF0E2'] },
  { name: 'Midnight souk', colors: ['#0C1026', '#27306B', '#C0392B', '#E8B04A', '#F5E9D0'] },
  { name: 'Sorbet', colors: ['#5B2A4E', '#E0608A', '#F8A978', '#FCE38A', '#FFF9EC'] },
  { name: 'Forest floor', colors: ['#0F2A1D', '#2F5D3A', '#7BA05B', '#D6C36A', '#F3EFD9'] },
  { name: 'Lilac hour', colors: ['#241B3A', '#5B4B8A', '#A78BD0', '#E3C9E8', '#FBF4FB'] },
  { name: 'Newsprint', colors: ['#111111', '#444444', '#D6331F', '#CFC8B8', '#F3EFE4'] },
  { name: 'Lapis & saffron', colors: ['#0B1437', '#1F3C88', '#3B82C4', '#F2B134', '#FFF6DE'] },
];
