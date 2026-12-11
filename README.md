# Khayalume · خَيَالُوم

The homepage and design editor for Khayalume: a design tool that runs in a browser tab. *Khayal* is Arabic for imagination; *lume* is light.

Built with React 19, Vite, Tailwind CSS v4, `motion/react`, Lucide icons and fabric.js (the editor canvas).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

## Map

| Path | What it is |
| --- | --- |
| `src/index.css` | Design tokens (`@theme`), glass panels, homepage and editor styles, reduced-motion rules |
| `src/components/Nav.tsx` | Frosted-glass top bar, theme switch, phone menu |
| `src/components/Hero.tsx` | Headline, template search bar, quick-create row and the workspace preview that tilts flat on scroll |
| `src/components/Showcase.tsx` | The pinned studio section: scrolling moves through four modes (design, video, science, web) |
| `src/components/Gallery.tsx` | Every template in two rows that drift in opposite directions, filterable, each linking into the editor |
| `src/components/Bento.tsx` | The four ecosystem cards (AI, collaboration, marketplace, export) |
| `src/components/Pricing.tsx` | The free plan and the two planned ones. **Prices live in the `PLANS` array at the top** |
| `src/components/Finale.tsx` | Closing call to action and footer, in the opposite theme's colours; the background fades over on scroll |
| `src/lib/forge.ts` | Pattern Forge: 23 shape generators. No DOM or canvas code |
| `src/lib/moods.ts` | The five-colour palettes |
| `src/lib/catalog.ts`, `src/assets/templates/*.webp` | **Generated** by `scripts/thumbs.mjs`: template list, counts and preview images for the homepage |
| `src/editor/core.ts` | `Studio`: the fabric canvas, pages, undo history, snapping, zoom, touch gestures, saving and rendering |
| `src/editor/Editor.tsx` | Editor shell: top bar, tool rail, pages strip, start screen, export menu, quick find |
| `src/editor/Toolbar.tsx`, `Panels.tsx`, `ui.tsx` | Contextual toolbar, side panels and shared controls |
| `src/editor/templates.ts`, `library.ts`, `icons.ts` | Templates, fonts, sizes, shapes, ornaments and the icon set |
| `src/editor/store.ts`, `zip.ts` | IndexedDB storage and a small ZIP writer for multi-page exports |

After changing templates, shapes or fonts, refresh the homepage's pictures and numbers:

```bash
node scripts/thumbs.mjs   # needs Playwright with Chromium
```

## The homepage

Black and white only; template pictures are shown in grey and turn to colour when pointed at (`.mono-art` in `src/index.css`). Headings are set in Instrument Serif, everything else in Plus Jakarta Sans.

**Anything not built carries a "Soon" tag** (`Status` in `src/components/Atmosphere.tsx`): video, animation, AI generation, collaboration and the marketplace. The search bar's Generate button has no AI behind it. It opens the closest template (`findTemplates` in `Hero.tsx`), or the size picker when nothing matches, and the line under the bar says so. Keep that line true if this changes.

Scroll effects use `motion/react` (`useScroll`, `useTransform`, `whileInView`) and are switched off under `prefers-reduced-motion`: the preview sits flat, the studio section is not pinned and its modes change by tapping.

## The editor

**Open the editor** goes to `#workspace`; `#workspace/new/<template id>` starts from a template. The editor is a separate chunk, loaded only when opened.

Other start links: `#workspace/new/custom` opens the size picker, and `#workspace/new/blank-<width>x<height>-<name>` opens an empty page of that size called "Untitled <name>".

Things most template editors do not have:

- **Pattern Forge**: rosettes, guilloche, lattices, ridgelines, spirographs and more, drawn from sliders. A placed shape keeps its sliders.
- **Mirror drawing**: the brush repeats each stroke around the centre of the page, 2 to 16 times, with or without reflection.
- **Recolour the page**: map every colour on the page onto a five-colour palette, swap one colour everywhere, or pick a colour off the page with the eyedropper.
- **Batch pages**: write `{name}` in a design, paste rows from a spreadsheet, get a page per row.
- **Atmospheres**: soft blurred-light backgrounds generated from a palette.
- **Quick find** (`/` or Ctrl/⌘ K): type the name of a tool, shape, pattern or template.

And the usual:

- Text (23 Google fonts, four of them Arabic), text on a curve, letter case, outline, highlight, shadows
- 94 shapes, 36 ornaments, 228 icons, lines and arrows, simple bar, line and donut charts
- Images: filters and adjustments, crop from any edge, rounded corners, cut to one of 20 shapes
- Gradients (linear and radial, with an editor), 15 blend modes, opacity
- Move, resize, rotate, snap, group, lock, hide, reorder, align to the page or to each other, even spacing, exact position and size, repeat as a grid or a ring
- Guides (thirds, columns, grid, margins), 30 templates, multiple pages, resize to any size, undo and redo per page
- **Transparent page** and export to PNG, JPG, WebP, PDF or SVG at up to 4×; transparent background; selection only; copy to the clipboard; every page as a `.zip`; and a project file that can be reopened
- Designs save automatically in the browser (IndexedDB). There are no accounts and no server.
- Two themes, white (default) and black. The tokens are in `src/index.css` (`ink`, `paper`, `panel`, `raised`, `accent`); `src/lib/theme.ts` switches them and remembers the choice in `localStorage`. `index.html` applies the saved theme before first paint.
- `#login` and `#signup` (`src/components/Auth.tsx`) are finished pages with no service behind them. They validate what is typed, send nothing and store nothing, and say so on the page. `submit` in that file is where a real account service would be called.
- Works with touch: tap to select, drag to move, pinch with two fingers to zoom and pan

Not built: AI generation, stock photo or video libraries, video and animation, live multi-user collaboration, accounts and cloud storage, background removal. SVG export does not carry blend modes or curved text reliably.

## Notes

- **Pricing is a statement of intent.** Only the free plan exists; nothing takes payment. The Studio and Team prices are placeholders.
- The logo is `src/assets/logo-mask.png`, an alpha mask cut from the original calligraphy artwork. CSS fills it with the ink colour of the current theme.
- `prefers-reduced-motion` is honoured: `MotionConfig reducedMotion="user"`, and CSS animations are neutralised.
