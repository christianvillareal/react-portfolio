import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SEO from './components/SEO';

//Import Core UI (it already ships Bootstrap's grid, reboot and utilities)
import '@coreui/coreui/dist/css/coreui.min.css';

//Import Global Styles (after the frameworks so tokens win)
import './css/global.css';

//Import Components
import Header from './components/Header';
import TopFold from './components/TopFold';
import Footer from './components/Footer';
import useScrollReveal from './hooks/useScrollReveal';

// Everything below the hero is its own chunk so the hero paints first on slow phones.
// The download starts right away (in parallel with the first render), not on demand.
const homeSectionsChunk = import('./components/HomeSections');
const HomeSections = lazy(() => homeSectionsChunk);

// The project page is its own route — loaded only when visited
const ProjectDetails = lazy(() => import('./components/ProjectDetails'));

const getBasename = () => {
  const publicUrl = process.env.PUBLIC_URL || '/';

  try {
    const pathname = new URL(publicUrl, window.location.origin).pathname;
    return pathname.replace(/\/$/, '') || '/';
  } catch {
    return publicUrl.replace(/\/$/, '') || '/';
  }
};

/**
 * Mount the below-the-fold sections once the hero has painted and the browser is
 * idle, so building them never competes with the hero's first paint. Visitors
 * landing mid-page (a #hash link or restored scroll) get them immediately.
 */
function useAfterFirstPaint(delay = 700) {
  const [ready, setReady] = useState(() => {
    // reload / back-forward: the browser will restore a scroll position, so the
    // full page height must be there right away
    const nav = performance.getEntriesByType?.('navigation')[0];
    const restoring = nav && (nav.type === 'reload' || nav.type === 'back_forward');
    return restoring || window.location.hash.length > 1 || window.scrollY > 0;
  });
  useEffect(() => {
    if (ready) return undefined;
    let idleId;
    const timer = setTimeout(() => {
      if ('requestIdleCallback' in window) {
        idleId = window.requestIdleCallback(() => setReady(true), { timeout: 600 });
      } else {
        setReady(true);
      }
    }, delay);
    // any scroll or key before then means the visitor wants the page now
    const now = () => setReady(true);
    window.addEventListener('scroll', now, { passive: true, once: true });
    window.addEventListener('keydown', now, { once: true });
    return () => {
      clearTimeout(timer);
      if (idleId && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleId);
      window.removeEventListener('scroll', now);
      window.removeEventListener('keydown', now);
    };
  }, [ready, delay]);
  return ready;
}

function App() {
  const basename = getBasename();
  const showRest = useAfterFirstPaint();
  useScrollReveal();

  // The build saves a finished copy of each page for crawlers (scripts/prerender.js),
  // kept hidden while the app loads. React has now replaced it, so show the page.
  useEffect(() => {
    document.getElementById('root')?.removeAttribute('data-prerendered');
  }, []);

  return (
    <Router basename={basename}>
      <div className="scroll-progress" aria-hidden="true" />
      <Header />

      <main>
        <Routes>
          {/* Home Route */}
          <Route path="/" element={
            <>
              <SEO
                title="Christian Villareal | Web Designer & Developer"
                description="I design and build fast, good-looking websites, landing pages and web apps that turn visitors into customers. Based in Cebu, Philippines — working with clients worldwide."
                imageAlt="Christian Villareal, web designer and developer"
                keywords="React developer, frontend portfolio, web developer, UI/UX designer, JavaScript, Philippines, Christian Villareal"
                url="/"
                type="website"
              />

              <section id="home"><TopFold /></section>
              {/* the rest of the story (see HomeSections) */}
              <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
                {showRest ? <HomeSections /> : <div style={{ minHeight: '100vh' }} />}
              </Suspense>
            </>
          } />

          {/* Project Details Route */}
          <Route
            path="/project/:id"
            element={<Suspense fallback={<div style={{ minHeight: '100vh' }} />}><ProjectDetails /></Suspense>}
          />
        </Routes>
      </main>

      <Footer />
    </Router>
  );
}

export default App;
