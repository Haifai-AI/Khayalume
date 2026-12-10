import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Backdrop, CursorLight, LogoMark } from './components/Atmosphere';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Tools } from './components/Tools';
import { Gallery } from './components/Gallery';
import { Pricing } from './components/Pricing';
import { Finale, Footer, Questions } from './components/Finale';
import { useGlassSpotlight } from './lib/useGlassSpotlight';

// The design editor is a separate chunk: the homepage never pays for it.
const Editor = lazy(() => import('./editor/Editor'));

const isWorkspace = () => window.location.hash.startsWith('#workspace');

function Home() {
  useGlassSpotlight();
  return (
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
        <Tools />
        <Gallery />
        <Pricing />
        <Questions />
        <Finale />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}

function EditorLoading() {
  return (
    <div className="fixed inset-0 grid place-items-center bg-abyss" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-5">
        <LogoMark className="h-20 w-16 animate-pulse" label="" />
        <p className="font-display text-xl italic text-ivory/80">Getting the editor ready…</p>
      </div>
    </div>
  );
}

export default function App() {
  const [workspace, setWorkspace] = useState(isWorkspace);

  useEffect(() => {
    const onHash = () => setWorkspace(isWorkspace());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Coming back from the editor lands at the top of the homepage, not mid-scroll.
  const wasWorkspace = useRef(workspace);
  useEffect(() => {
    if (wasWorkspace.current && !workspace) window.scrollTo(0, 0);
    wasWorkspace.current = workspace;
  }, [workspace]);

  return (
    <MotionConfig reducedMotion="user">
      {workspace ? (
        <Suspense fallback={<EditorLoading />}>
          <Editor />
        </Suspense>
      ) : (
        <Home />
      )}
    </MotionConfig>
  );
}
