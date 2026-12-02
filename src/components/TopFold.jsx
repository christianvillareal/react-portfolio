import React, { useState, useEffect, useRef } from 'react';
import { CContainer } from '@coreui/react';
import { ArrowDownTrayIcon, ArrowRightIcon, CalendarDaysIcon, StarIcon } from '@heroicons/react/24/solid';
import CustomButton from './CustomButton';
import { bookCall, openResume, scrollToSection } from '../utils/cta';
import clientInfo from '../data/clientInfo';
import { cachedProjectCount, fetchProjectCount } from '../utils/projectCount';
import CountUp from './ui/CountUp';
import styles from '../css/TopFold.module.css';

const roles = ['Developer', 'Designer'];
const LONGEST_ROLE = roles.reduce((a, b) => (b.length > a.length ? b : a));

const CAREER_START = 2017;

const heroReview = clientInfo.testimonials[0];
const shorten = (t, n) => (t.length > n ? `${t.slice(0, t.lastIndexOf(' ', n))}…` : t);

const stats = [
  { key: 'years', value: 9, label: 'Years of experience', caption: `Since ${CAREER_START}` },
  { key: 'projects', value: null, label: 'Projects completed', caption: 'Web · Brand · Apps' },
  // hours, taken from clientInfo.replyTime ('I reply within 24 hours' -> 24)
  { key: 'reply', value: Number((clientInfo.replyTime.match(/(d+)s*h/i) || [])[1]) || 24, suffix: 'h', label: 'Reply time', caption: 'or sooner' },
];

const PROJECT_BARS = [0.35, 0.5, 0.42, 0.62, 0.55, 0.74, 0.68, 0.86, 1];

/* small gradient line icons for the stat cards (24px grid) */
function StatIcon({ name }) {
  const id = `statGrad-${name}`;
  const paths = {
    years: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7.5V12l3 2" />
      </>
    ),
    projects: (
      <>
        <path d="M12 3.5 20.5 8 12 12.5 3.5 8z" />
        <path d="m3.5 12 8.5 4.5 8.5-4.5" />
        <path d="m3.5 16 8.5 4.5 8.5-4.5" />
      </>
    ),
    reply: (
      <>
        <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h0A1.5 1.5 0 0 1 4 14.5z" />
        <path d="m9 10.2 2 2 4-4" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22d3ee" />
          <stop offset="1" stopColor="#818cf8" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {paths[name]}
      </g>
    </svg>
  );
}

/* the little visual at the bottom of each stat card */
function StatVisual({ name, value }) {
  if (name === 'years') {
    return (
      <div className={styles.statTimeline} aria-hidden="true">
        <span className={styles.tlTrack}><span className={styles.tlFill} /></span>
        <span className={styles.tlLabels}>
          <span>{CAREER_START}</span>
          <span>Now</span>
        </span>
      </div>
    );
  }
  if (name === 'projects') {
    return (
      <div className={styles.statBars} aria-hidden="true">
        {PROJECT_BARS.map((h, i) => (
          <span key={i} style={{ '--h': h, '--i': i }} />
        ))}
      </div>
    );
  }
  // a 24-hour strip: every hour of the day, from your message to my reply
  return (
    <div className={styles.statHours} aria-hidden="true">
      <span className={styles.hoursTrack}>
        {Array.from({ length: value }, (_, i) => <span key={i} style={{ '--i': i }} />)}
      </span>
      <span className={styles.tlLabels}>
        <span>You ask</span>
        <span>I reply</span>
      </span>
    </div>
  );
}

const stack = [
  'React', 'Next.js', 'JavaScript', 'HTML5', 'CSS3', 'Bootstrap',
  'WordPress', 'MVC.NET', 'Contentful', 'Adobe Creative Cloud', 'UI/UX Design', 'Responsive Web',
];

function useTypewriter(words) {
  // reduced motion (also used when the build saves the page for crawlers): show the first word, no typing
  const [still] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(still ? words[0] : '');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (still) return undefined;
    const full = words[index];
    let delay = deleting ? 70 : 120;
    if (!deleting && text === full) delay = 2000;

    const t = setTimeout(() => {
      if (!deleting && text === full) {
        setDeleting(true);
      } else if (deleting && text === '') {
        setDeleting(false);
        setIndex((i) => (i + 1) % words.length);
      } else {
        setText(deleting ? full.slice(0, text.length - 1) : full.slice(0, text.length + 1));
      }
    }, delay);

    return () => clearTimeout(t);
  }, [still, text, deleting, index, words]);

  return text;
}

function TopFold() {
  const typed = useTypewriter(roles);
  const heroRef = useRef(null);
  // projects stat = number of projects published in Contentful
  const [projectCount, setProjectCount] = useState(cachedProjectCount);

  useEffect(() => {
    let alive = true;
    fetchProjectCount()
      .then((n) => { if (alive) setProjectCount(n); })
      .catch(() => { /* keep the cached value, if any */ });
    return () => { alive = false; };
  }, []);

  // Mouse-reactive glow + parallax (CSS vars only, no re-renders)
  useEffect(() => {
    const el = heroRef.current;
    if (!el || window.matchMedia('(pointer: coarse)').matches) return undefined;

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--px', x.toFixed(3));
      el.style.setProperty('--py', y.toFixed(3));
      el.style.setProperty('--gx', `${e.clientX - r.left}px`);
      el.style.setProperty('--gy', `${e.clientY - r.top}px`);
    };
    el.addEventListener('pointermove', onMove);
    return () => el.removeEventListener('pointermove', onMove);
  }, []);


  return (
    <div className={styles.hero} ref={heroRef}>
      <div className="grid-bg" aria-hidden="true" />
      <div className={styles.glow} aria-hidden="true" />
      <div className={`${styles.orb} ${styles.orb1}`} aria-hidden="true" />
      <div className={`${styles.orb} ${styles.orb2}`} aria-hidden="true" />

      <CContainer className={styles.inner}>
        <div className={styles.grid}>
          {/* Left: intro copy */}
          <div className={styles.copy}>
            <p className={`reveal-now ${styles.status}`}>
              <span className={styles.statusDot} />
              {clientInfo.availability}
            </p>

            <h1 className={styles.title}>
              <span className={`reveal-now ${styles.hello}`} data-delay="1">
                Hi, I'm Christian —
              </span>
              <span className={`reveal-now ${styles.headline}`} data-delay="2">
                Creative{' '}
                <span className={styles.typeWrap}>
                  {/* invisible longest word holds the space, so typing never reflows the headline */}
                  <span className={styles.typeGhost} aria-hidden="true">{LONGEST_ROLE}</span>
                  <span className={styles.typeLive}>
                    <span className="gradient-text">{typed}</span>
                    <span className={styles.caret} aria-hidden="true" />
                  </span>
                </span>
              </span>
            </h1>

            <p className={`reveal-now ${styles.body}`} data-delay="3">
              I design and build fast, good-looking websites, landing pages and web apps that turn
              visitors into customers — from first sketch to launch.
            </p>

            <div className={`reveal-now ${styles.actions}`} data-delay="4">
              <CustomButton text="View my work" Icon={ArrowRightIcon} onClick={() => scrollToSection('projects')} />
              <CustomButton text="Book a call" Icon={CalendarDaysIcon} variant="ghost" onClick={() => bookCall(clientInfo.bookingUrl)} />
              <button type="button" className={styles.resumeLink} onClick={openResume}>
                <ArrowDownTrayIcon aria-hidden="true" />
                Download Resume
              </button>
            </div>

            <div className={`reveal-now ${styles.meta}`} data-delay="5">
              <span className="mono">{'// based in Cebu City, PH'}</span>
              <span className={styles.metaSep} />
              <span className="mono">{clientInfo.replyTime}</span>
            </div>
          </div>

          {/* Right: portrait */}
          <div className={`reveal-now ${styles.visual}`} data-anim="zoom" data-delay="2">
           {/* everything inside tilts toward the mouse; layers sit at different depths */}
           <div className={styles.tilt}>
            <div className={styles.ring} aria-hidden="true" />
            <div className={styles.ring2} aria-hidden="true" />

            {/* backdrop card — the photo breaks out of its top edge */}
            <div className={styles.card} aria-hidden="true">
              <span className={styles.cardGrid} />
              <span className={styles.cardGlow} />
              <span className={styles.sweep} />
              <span className={`${styles.cardMeta} ${styles.metaTL}`}>EST. 2017</span>
              <span className={`${styles.cardMeta} ${styles.metaBR}`}>CEBU · PH</span>
              <span className={styles.corner} />
            </div>

            <div className={styles.headGlow} aria-hidden="true" />

            {/* WebP (31 KB / 91 KB) for modern browsers, resized PNG fallback.
                `display: contents` keeps the <picture> wrapper out of the 3D chain. */}
            <picture className={styles.picture}>
              <source
                type="image/webp"
                srcSet={`${process.env.PUBLIC_URL}/images/christian-villareal-cutout-480.webp 480w, ${process.env.PUBLIC_URL}/images/christian-villareal-cutout-900.webp 900w`}
                sizes="(max-width: 640px) 82vw, 440px"
              />
              <img
                className={styles.photo}
                src={`${process.env.PUBLIC_URL}/images/christian-villareal-cutout-900.png`}
                alt="Christian Villareal"
                width={900}
                height={1050}
                fetchpriority="high"
                decoding="async"
                onError={(e) => {
                  // fall back to the original photo if the cutout is missing
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = `${process.env.PUBLIC_URL}/images/christian-villareal.png`;
                }}
              />
            </picture>

            <div className={`${styles.chip} ${styles.chipCode}`}>
              <span className={styles.chipDot} />
              <code>&lt;Frontend /&gt;</code>
            </div>

            {/* only real reviews: the first testimonial in src/data/clientInfo.js */}
            {heroReview && (
              <div className={`${styles.chip} ${styles.review}`}>
                <div className={styles.stars} aria-label="5 star rating">
                  {[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} />)}
                  <span>5.0</span>
                </div>
                <p className={styles.reviewTitle}>{heroReview.name}{heroReview.company ? ` · ${heroReview.company}` : ''}</p>
                <p className={styles.reviewText}>“{shorten(heroReview.quote, 90)}”</p>
              </div>
            )}
           </div>
          </div>
        </div>

        {/* Stats */}
        <div className={styles.stats}>
          {stats.map((stat, i) => {
            const s = stat.key === 'projects' ? { ...stat, value: projectCount } : stat;
            return (
            <div key={s.key} className={`reveal card-glass spot ${styles.stat}`} data-delay={i + 1}>
              <div className={styles.statHead}>
                <span className={styles.statIcon}><StatIcon name={s.key} /></span>
                <span className={styles.statCaption}>{s.caption}</span>
              </div>
              <div className={styles.statMain}>
                <span className={styles.statValue}>
                  <CountUp end={s.value} />
                  <span className={styles.statPlus}>{s.suffix || '+'}</span>
                </span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
              <StatVisual name={s.key} value={s.value} />
            </div>
            );
          })}
        </div>
      </CContainer>

      {/* Tech stack marquee */}
      <div className={`reveal ${styles.marquee}`} data-delay="2" aria-label="Tech stack">
        <div className={styles.track}>
          {[...stack, ...stack].map((item, i) => (
            <span key={i} className={styles.tech} aria-hidden={i >= stack.length}>
              <span className={styles.techDot}>✦</span>
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default TopFold;
