import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Backdrop, CursorLight, LogoMark } from './components/Atmosphere';
import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Tools } from './components/Tools';
import { Gallery } from './components/Gallery';
import { Pricing } from './components/Pricing';
import { Finale, Footer, Questions } from './components/Finale';
import { Auth } from './components/Auth';
import { useGlassSpotlight } from './lib/useGlassSpotlight';

// The design editor is a separate chunk: the homepage never pays for it.
const Editor = lazy(() => import('./editor/Editor'));

type Route = 'home' | 'workspace' | 'login' | 'signup';

const readRoute = (): Route => {
  const hash = window.location.hash;
  if (hash.startsWith('#workspace')) return 'workspace';
  if (hash === '#login') return 'login';
  if (hash === '#signup') return 'signup';
  return 'home';
};

function Home() {
  useGlassSpotlight();
  return (
    <div id="top" className="relative min-h-screen">
      <Backdrop />
      <CursorLight />
      <a
        href="#studio"
        className="sr-only z-[100] rounded-full bg-accent px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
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
    <div className="fixed inset-0 grid place-items-center bg-paper" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-5">
        <LogoMark className="h-20 w-16 animate-pulse" label="" />
        <p className="font-display text-xl italic text-ink/80">Getting the editor ready…</p>
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState(readRoute);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Arriving on the homepage from another page: go to the section the link named, or the top.
  const last = useRef(route);
  useEffect(() => {
    if (route === 'home' && last.current !== 'home') {
      const target = document.getElementById(window.location.hash.slice(1));
      // Sections below the fold have estimated heights until they are drawn, so settle twice.
      const go = () => target?.scrollIntoView({ behavior: 'instant' });
      if (target && target.id !== 'top') {
        go();
        requestAnimationFrame(() => requestAnimationFrame(go));
      }
      else window.scrollTo({ top: 0, behavior: 'instant' });
    }
    last.current = route;
  }, [route]);

  return (
    <MotionConfig reducedMotion="user">
      {route === 'workspace' ? (
        <Suspense fallback={<EditorLoading />}>
          <Editor />
        </Suspense>
      ) : route === 'home' ? (
        <Home />
      ) : (
        <Auth mode={route} />
      )}
    </MotionConfig>
  );
}
