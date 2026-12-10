// Pictures of the templates, drawn ahead of time by scripts/thumbs.mjs so the homepage
// never has to load the editor to show them.
const files = import.meta.glob('../assets/templates/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

export const templateImage = (id: string): string => files[`../assets/templates/${id}.webp`] ?? '';

/** Opens the editor on a fresh copy of a template. */
export const templateLink = (id: string) => `#workspace/new/${id}`;
