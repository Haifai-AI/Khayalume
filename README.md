# Khayalume · خَيَالُوم

The homepage and design editor for Khayalume, an all-in-one creative atelier for graphic design, presentations, video and animation, web design, whiteboards, scientific illustration and AI creation.

Built with React 19, Vite, Tailwind CSS v4, `motion/react`, Lucide icons and fabric.js (the editor canvas), in a "Glassical" style that pairs classical royal luxury with modern glassmorphism.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

## Map

| Path | What it is |
| --- | --- |
| `src/index.css` | Design tokens (`@theme`), glass panels, gold shimmer, hairline grid, keyframes and reduced-motion rules |
| `src/lib/useGlassSpotlight.ts` | Feeds the pointer position to every `.glass` panel so its 1px gold border catches the light |
| `src/components/Atmosphere.tsx` | Backdrop (ambient glows, grid, grain), cursor light, `LogoMark`, gold corner accents |
| `src/components/Hero.tsx` | Headline, AI command bar, discipline switcher, guided tour |
| `src/components/HeroWidgets.tsx` | The four orbiting parallax widgets (palette, layers, keyframe curve, collaborator) |
| `src/components/preview/*` | The morphing workspace window and its four canvases |
| `src/components/Disciplines.tsx`, `Bento.tsx`, `Finale.tsx` | Sections below the fold |
| `src/editor/core.ts` | `Studio`: the fabric canvas, pages, undo history, snapping, zoom, touch gestures, saving and rendering |
| `src/editor/Editor.tsx` | Editor shell: top bar, tool rail, pages strip, start screen, export and resize menus |
| `src/editor/Toolbar.tsx`, `Panels.tsx`, `ui.tsx` | Contextual toolbar, side panels and shared controls |
| `src/editor/templates.ts`, `library.ts`, `icons.ts` | Templates, fonts, sizes, shapes, ornaments and the icon set |
| `src/editor/store.ts`, `zip.ts` | IndexedDB storage and a small ZIP writer for multi-page exports |

## The editor

**Enter Workspace** opens the editor at `#workspace`. It is a separate chunk, loaded only when opened.

- Text (23 Google fonts, including Arabic), shapes, lines, ornaments, icons, uploaded images, freehand drawing
- Move, resize, rotate, snap to the page and to other objects, group, lock, hide, reorder, align, flip, duplicate, copy and paste
- Image filters and adjustments, rounded image corners, shadows, text outline and highlight, gradients
- Templates, multiple pages, resize to any size, undo and redo per page
- Export to PNG, JPG, SVG or PDF; every page as a `.zip`; and a project file that can be reopened
- Designs save automatically in the browser (IndexedDB). There are no accounts and no server.
- Works with touch: tap to select, drag to move, pinch with two fingers to zoom and pan

Not built: AI generation, stock photo or video libraries, video editing, live multi-user collaboration, accounts and cloud storage, image cropping, charts and tables.

## Notes

- The logo is `src/assets/logo-mask.png`, an alpha mask cut from the original calligraphy artwork. CSS fills it with a brushed-gold gradient, so it can shimmer and be recoloured.
- **Generate** is a front-end demo. It routes the prompt to the closest discipline by keyword and shows the matching preset canvas. Nothing is sent to an AI model yet.
- Choosing a swatch in the floating palette card recolours every canvas live.
- `prefers-reduced-motion` is honoured: `MotionConfig reducedMotion="user"`, CSS animations are neutralised, and the SVG motion paths and parallax are switched off.
