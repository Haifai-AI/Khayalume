// Renders every template to a small WebP for the homepage, and writes the facts the homepage
// quotes (how many templates, shapes, fonts…) so they never drift from what the editor ships.
//
//   node scripts/thumbs.mjs
//
// Needs Playwright with Chromium available (`npx playwright install chromium`). It is a
// maintenance tool: run it after changing src/editor/templates.ts or the libraries.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'src/assets/templates');
const WIDTH = 560;

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const server = await createServer({ root, server: { port: 5198, hmr: false }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto('http://localhost:5198/');
  const data = await page.evaluate(async (width) => {
    const core = await import('/src/editor/core.ts');
    const lib = await import('/src/editor/library.ts');
    const { TEMPLATES, TEMPLATE_KINDS } = await import('/src/editor/templates.ts');
    const { FORGE } = await import('/src/lib/forge.ts');
    const { ICONS } = await import('/src/editor/icons.ts');
    const images = [];
    for (const t of TEMPLATES) {
      const { art } = await core.renderTemplate(t, width);
      images.push({ id: t.id, url: art.toDataURL('image/webp', 0.84) });
    }
    return {
      images,
      kinds: TEMPLATE_KINDS,
      templates: TEMPLATES.map((t) => ({ id: t.id, name: t.name, kind: t.kind, tag: t.tag, w: t.w, h: t.h })),
      counts: {
        templates: TEMPLATES.length,
        shapes: lib.SHAPES.length,
        ornaments: lib.GRAPHICS.length,
        generators: FORGE.length,
        icons: Object.keys(ICONS).length,
        fonts: lib.FONTS.length,
        gradients: lib.GRADIENTS.length,
        moods: lib.MOODS.length,
      },
    };
  }, WIDTH);

  await mkdir(outDir, { recursive: true });
  for (const f of await readdir(outDir)) if (f.endsWith('.webp')) await rm(path.join(outDir, f));
  let bytes = 0;
  for (const { id, url } of data.images) {
    const buf = Buffer.from(url.split(',')[1], 'base64');
    bytes += buf.length;
    await writeFile(path.join(outDir, `${id}.webp`), buf);
  }
  const catalog = `// Written by scripts/thumbs.mjs. Do not edit by hand: run the script instead.
export interface CatalogTemplate {
  id: string;
  name: string;
  kind: string;
  tag: string;
  w: number;
  h: number;
}

export const TEMPLATE_KINDS: string[] = ${JSON.stringify(data.kinds)};

export const CATALOG: CatalogTemplate[] = ${JSON.stringify(data.templates, null, 2)};

export const COUNTS = ${JSON.stringify(data.counts, null, 2)};
`;
  await writeFile(path.join(root, 'src/lib/catalog.ts'), catalog);
  console.log(`${data.images.length} thumbnails, ${(bytes / 1024).toFixed(0)} KB in all`, data.counts);
} finally {
  await browser.close();
  await server.close();
}
