import React, { useEffect, useRef, useState } from 'react';
import { CContainer } from '@coreui/react';
import { StarIcon } from '@heroicons/react/24/solid';
import SectionHeading from './ui/SectionHeading';
import CtaBand from './ui/CtaBand';
import { hireMe } from '../utils/cta';
import clientInfo from '../data/clientInfo';
import styles from '../css/Clients.module.css';

// Real testimonials live in src/data/clientInfo.js — this section stays hidden until there is one.
const withBase = (src) => (src && src.startsWith('/') ? `${process.env.PUBLIC_URL}${src}` : src);
const clientList = clientInfo.testimonials.map((t, i) => ({
  id: i + 1,
  name: t.name,
  role: [t.role, t.company].filter(Boolean).join(' · '),
  quote: t.quote,
  url: t.url,
  imageSrc: withBase(t.photo) || '',
}));

const COPIES = 3;        // render the list 3× so the loop never shows a gap
const SPEED = 38;        // px per second
const N = clientList.length;

function Clients() {
  if (!N) return null;
  return <ClientsSlider />;
}

function ClientsSlider() {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const ctrl = useRef({ offset: 0, target: null, paused: false, dragging: false, dragOrigin: 0, setW: 0, step: 0, jump: null });
  const [active, setActive] = useState(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return undefined;
    const c = ctrl.current;
    const cards = Array.from(track.children);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    let last = performance.now();
    let lastActive = -1;

    // width of ONE copy of the list (distance between card 0 and card N)
    const measure = () => {
      c.setW = cards[N].offsetLeft - cards[0].offsetLeft;
      c.step = cards[1].offsetLeft - cards[0].offsetLeft;
    };
    measure();

    // jump so testimonial i sits in the centre
    c.jump = (i) => {
      const vw = viewport.clientWidth;
      const card = cards[N + i];
      // position of card centre inside the track, minus centre of viewport
      let goal = card.offsetLeft + card.offsetWidth / 2 - vw / 2 - c.setW;
      // pick the nearest equivalent loop position so it never spins far
      while (goal - c.offset > c.setW / 2) goal -= c.setW;
      while (c.offset - goal > c.setW / 2) goal += c.setW;
      c.target = goal;
    };

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (c.target !== null) {
        // ease toward the requested card
        c.offset += (c.target - c.offset) * Math.min(1, dt * 6);
        if (Math.abs(c.target - c.offset) < 0.5) {
          c.offset = c.target;
          c.target = null;
        }
      } else if (!c.paused && !c.dragging && !reduce) {
        c.offset += SPEED * dt;
      }

      // keep offset inside one loop length — shift any target / drag origin by the
      // same amount so jumps and drags don't snap when the loop wraps
      if (c.setW) {
        const wrapped = ((c.offset % c.setW) + c.setW) % c.setW;
        const delta = wrapped - c.offset;
        if (delta) {
          c.offset = wrapped;
          if (c.target !== null) c.target += delta;
          c.dragOrigin += delta;
        }
      }

      track.style.transform = `translate3d(${-(c.offset + c.setW)}px,0,0)`;

      // focus: 1 at the viewport centre → 0 one card-width away
      const vw = viewport.clientWidth;
      const centre = vw / 2 + c.offset + c.setW;
      let best = 0;
      let bestF = -1;
      cards.forEach((el, i) => {
        const mid = el.offsetLeft + el.offsetWidth / 2;
        const f = Math.max(0, 1 - Math.abs(mid - centre) / (el.offsetWidth * 1.05));
        el.style.setProperty('--f', f.toFixed(3));
        if (f > bestF) { bestF = f; best = i % N; }
      });
      if (best !== lastActive) {
        lastActive = best;
        setActive(best);
      }

      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // ---- interactions ----
    const onEnter = () => { c.paused = true; };
    const onLeave = () => { c.paused = false; };

    let startX = 0;
    c.dragOrigin = 0;
    const onDown = (e) => {
      c.dragging = true;
      c.target = null;
      startX = e.clientX;
      c.dragOrigin = c.offset;
      viewport.setPointerCapture?.(e.pointerId);
      viewport.classList.add(styles.grabbing);
    };
    const onMove = (e) => {
      if (!c.dragging) return;
      c.offset = c.dragOrigin - (e.clientX - startX);
    };
    const onUp = () => {
      if (!c.dragging) return;
      c.dragging = false;
      viewport.classList.remove(styles.grabbing);
      // settle on the nearest card
      c.jump(lastActive < 0 ? 0 : lastActive);
    };

    viewport.addEventListener('pointerenter', onEnter);
    viewport.addEventListener('pointerleave', onLeave);
    viewport.addEventListener('pointerdown', onDown);
    viewport.addEventListener('pointermove', onMove);
    viewport.addEventListener('pointerup', onUp);
    viewport.addEventListener('pointercancel', onUp);
    window.addEventListener('resize', measure);

    return () => {
      cancelAnimationFrame(raf);
      viewport.removeEventListener('pointerenter', onEnter);
      viewport.removeEventListener('pointerleave', onLeave);
      viewport.removeEventListener('pointerdown', onDown);
      viewport.removeEventListener('pointermove', onMove);
      viewport.removeEventListener('pointerup', onUp);
      viewport.removeEventListener('pointercancel', onUp);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const go = (i) => ctrl.current.jump?.(((i % N) + N) % N);

  const looped = Array.from({ length: COPIES }, (_, copy) =>
    clientList.map((client) => ({ ...client, key: `${copy}-${client.id}`, clone: copy !== 1 }))
  ).flat();

  return (
    <CContainer>
      <SectionHeading
        index="06"
        eyebrow="Testimonials"
        title="Kind words from"
        highlight="clients"
        subtitle="Don't just take my word for it — here's what the people I've worked with say."
      >
        <div className={styles.navigation}>
          <button type="button" className={styles.navBtn} onClick={() => go(active - 1)} aria-label="Previous testimonial">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" className={styles.navBtn} onClick={() => go(active + 1)} aria-label="Next testimonial">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </SectionHeading>

      <div className={`reveal ${styles.viewport}`} data-delay="2" ref={viewportRef}>
        <div className={styles.track} ref={trackRef}>
          {looped.map((client) => (
            <figure
              key={client.key}
              className={`card-glass spot ${styles.card}`}
              aria-hidden={client.clone ? 'true' : undefined}
            >
              <div className={styles.top}>
                <div className={styles.stars} role="img" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((s) => <StarIcon key={s} />)}
                </div>
                <span className={styles.quoteMark} aria-hidden="true">”</span>
              </div>

              <blockquote className={styles.quote}>{client.quote}</blockquote>

              <figcaption className={styles.person}>
                {client.imageSrc ? (
                <img
                  src={client.imageSrc}
                  alt={client.clone ? '' : client.name}
                  className={styles.avatar}
                  width={48}
                  height={48}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                />
                ) : (
                  <span className={`${styles.avatar} ${styles.initials}`} aria-hidden="true">
                    {client.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                  </span>
                )}
                <div>
                  <p className={styles.name}>{client.name}</p>
                  <p className={styles.role}>{client.role}</p>
                  {client.url && !client.clone && (
                    <a className={styles.source} href={client.url} target="_blank" rel="noopener noreferrer">View original review</a>
                  )}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* dots, with the arrows beside them on phones (in the heading on larger screens) */}
      <div className={styles.controls}>
        <button type="button" className={`${styles.navBtn} ${styles.ctrlBtn}`} onClick={() => go(active - 1)} aria-label="Previous testimonial">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <div className={styles.dots} role="tablist" aria-label="Choose testimonial">
          {clientList.map((client, i) => (
            <button
              key={client.id}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-label={`Testimonial from ${client.name}`}
              className={`${styles.dot} ${active === i ? styles.dotActive : ''}`}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button type="button" className={`${styles.navBtn} ${styles.ctrlBtn}`} onClick={() => go(active + 1)} aria-label="Next testimonial">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>

      <CtaBand
        compact
        title="Want to be my next success story?"
        primary={{ label: 'Start a project', onClick: () => hireMe() }}
      />
    </CContainer>
  );
}

export default Clients;
