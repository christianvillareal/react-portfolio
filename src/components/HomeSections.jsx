import React, { Suspense, lazy } from 'react';
import Services from './Services';
import Projects from './Projects';
import Experience from './Experience';
import Skills from './Skills';
import Clients from './Clients';
import Contact from './Contact';
import LaptopShowcase from './LaptopShowcase';
import PhoneShowcase from './PhoneShowcase';
import Brands from './Brands';
import Faq from './Faq';
import FreeReview from './FreeReview';
import clientInfo from '../data/clientInfo';

// News brings in Swiper — its own chunk
const News = lazy(() => import('./News'));

/*
 * Everything below the hero. App loads this as a separate chunk so the hero can
 * paint first (fast LCP on phones); this streams in right after.
 *
 * Story arc: who I am → what I build → proof → range → journey →
 * toolkit → always learning → how I can help → free review → trust → questions → let's talk
 * Section ids match Header + Footer navigation.
 */
/*
 * Sections in page order. Every other one gets the lighter "section-alt" band
 * (see global.css) so the page reads as distinct blocks; optional sections are
 * filtered out first so the alternation never breaks.
 * `padded: false` = scroll-driven showcases that manage their own spacing.
 */
const SECTIONS = [
  { id: 'showcase', label: 'What I build', padded: false, content: <LaptopShowcase /> },
  { id: 'projects', content: <><Projects /><Brands /></> },
  { id: 'mobile', label: 'Mobile games and apps', padded: false, content: <PhoneShowcase /> },
  { id: 'experience', content: <Experience /> },
  { id: 'skills', content: <Skills /> },
  {
    id: 'news',
    content: <Suspense fallback={<div style={{ minHeight: 640 }} />}><News /></Suspense>,
  },
  { id: 'services', content: <Services /> },
  { id: 'review', label: 'Free website review', show: !!clientInfo.freeReview?.enabled, content: <FreeReview /> },
  { id: 'clients', show: clientInfo.testimonials.length > 0, content: <Clients /> },
  { id: 'faq', content: <Faq /> },
  { id: 'contact', content: <Contact /> },
];

function HomeSections() {
  return (
    <>
      {SECTIONS.filter((s) => s.show !== false).map((s, i) => {
        const classes = [s.padded === false ? '' : 'section', i % 2 ? 'section-alt' : ''].filter(Boolean).join(' ');
        return (
          <section key={s.id} id={s.id} className={classes || undefined} aria-label={s.label}>
            {s.content}
          </section>
        );
      })}
    </>
  );
}

export default HomeSections;
