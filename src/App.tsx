import { MotionConfig } from 'motion/react';
import { Backdrop, CursorLight } from './components/Atmosphere';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Disciplines } from './components/Disciplines';
import { Bento } from './components/Bento';
import { Finale, Footer } from './components/Finale';
import { useGlassSpotlight } from './lib/useGlassSpotlight';

export default function App() {
  useGlassSpotlight();

  return (
    <MotionConfig reducedMotion="user">
      <div id="top" className="relative min-h-screen">
        <Backdrop />
        <CursorLight />
        <a
          href="#studio"
          className="sr-only z-[100] rounded-full bg-gold px-4 py-2 text-velvet focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Nav />
        <main className="relative z-10 overflow-x-clip">
          <Hero />
          <Disciplines />
          <Bento />
          <Finale />
        </main>
        <div className="relative z-10">
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}
