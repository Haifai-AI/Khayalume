# Khayalume · خَيَالُوم

The homepage for Khayalume, an all-in-one creative atelier for graphic design, presentations, video and animation, web design, whiteboards, scientific illustration and AI creation.

Built with React 19, Vite, Tailwind CSS v4, `motion/react` and Lucide icons, in a "Glassical" style that pairs classical royal luxury with modern glassmorphism.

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

## Notes

- The logo is `public/logo-mask.png`, an alpha mask cut from the original calligraphy artwork. CSS fills it with a brushed-gold gradient, so it can shimmer and be recoloured.
- **Generate** is a front-end demo. It routes the prompt to the closest discipline by keyword and shows the matching preset canvas. Nothing is sent to an AI model yet.
- Choosing a swatch in the floating palette card recolours every canvas live.
- `prefers-reduced-motion` is honoured: `MotionConfig reducedMotion="user"`, CSS animations are neutralised, and the SVG motion paths and parallax are switched off.
