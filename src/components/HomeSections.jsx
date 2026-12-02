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
function HomeSections() {
  return (
    <>
      <section id="showcase" aria-label="What I build"><LaptopShowcase /></section>
      <section id="projects" className="section">
        <Projects />
        <Brands />
      </section>
      <section id="mobile" aria-label="Mobile games and apps"><PhoneShowcase /></section>
      <section id="experience" className="section"><Experience /></section>
      <section id="skills" className="section"><Skills /></section>
      <section id="news" className="section">
        <Suspense fallback={<div style={{ minHeight: 640 }} />}><News /></Suspense>
      </section>
      <section id="services" className="section"><Services /></section>
      {clientInfo.freeReview?.enabled && (
        <section id="review" className="section" aria-label="Free website review"><FreeReview /></section>
      )}
      {clientInfo.testimonials.length > 0 && (
        <section id="clients" className="section"><Clients /></section>
      )}
      <section id="faq" className="section"><Faq /></section>
      <section id="contact" className="section"><Contact /></section>
    </>
  );
}

export default HomeSections;
