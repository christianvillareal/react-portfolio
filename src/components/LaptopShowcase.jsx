import React, { useEffect, useRef, useState } from 'react';
import ServiceIcon from './ui/ServiceIcon';
import { hireMe } from '../utils/cta';
import useScrollSlider from '../hooks/useScrollSlider';
import styles from '../css/LaptopShowcase.module.css';

/*
 * Scroll-driven "wow" section.
 *  0.00 – 0.32  laptop lid opens (3D CSS transform)
 *  0.30 – 0.38  screen boots
 *  0.38 – 1.00  featured services play on the screen, one per scroll step
 * All continuous motion is driven by CSS variables written in a rAF loop;
 * React state only changes when the active service changes.
 */

const featured = [
  {
    icon: 'code',
    title: 'Web Development',
    text: 'Fast, scalable React and WordPress builds — clean components, solid performance and pixel-perfect responsive layouts.',
    url: 'christian.dev/build',
    contact: 'web-development',
  },
  {
    icon: 'uxui',
    title: 'UX/UI Design',
    text: 'Wireframes to polished interfaces. I design flows that feel effortless and test them until they do.',
    url: 'christian.dev/design',
    contact: 'ui-ux',
  },
  {
    icon: 'branding',
    title: 'Branding & Identity',
    text: 'Logos, colour systems and typography that give your business a confident, consistent voice.',
    url: 'christian.dev/brand',
    contact: 'branding',
  },
  {
    icon: 'appdev',
    title: 'App Development',
    text: 'Mobile experiences that ship — designed for real users and built to run smoothly on iOS and Android.',
    url: 'christian.dev/apps',
    contact: 'other',
  },
];

// the four service slides live between these points of the section's scroll progress
const SLIDES_START = 0.38;
const SLIDES_END = 0.98;
// one equal slice of the scroll range per featured service
const SERVICE_EDGES = featured.map((_, i) => SLIDES_START + ((SLIDES_END - SLIDES_START) * i) / featured.length);
// resting points for the scroll slider: the closed lid first, so ONE scroll plays the
// whole opening and lands on the first service (no long manual scroll to open it)
const SLIDE_EDGES = [0, ...SERVICE_EDGES, SLIDES_END];
const SLIDE_ANCHORS = [0, ...SERVICE_EDGES.map((e, i) => (e + SLIDE_EDGES[i + 2]) / 2)];

const clamp = (v, min = 0, max = 1) => Math.min(Math.max(v, min), max);
const range = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => 1 - Math.pow(1 - t, 3);

/* ---------------- Screen scenes ---------------- */

const codeLines = [
  [['k', 'import'], ['t', ' { Hero, Projects } '], ['k', 'from'], ['s', " './ui'"], ['t', ';']],
  [],
  [['k', 'export default function'], ['f', ' Portfolio'], ['t', '() {']],
  [['t', '  '], ['k', 'return'], ['t', ' (']],
  [['t', '    '], ['g', '<Layout'], ['a', ' theme'], ['t', '='], ['s', '"dark"'], ['g', '>']],
  [['t', '      '], ['g', '<Hero'], ['a', ' title'], ['t', '='], ['s', '"Build fast"'], ['g', ' />']],
  [['t', '      '], ['g', '<Projects'], ['a', ' data'], ['t', '={'], ['f', 'work'], ['t', '}'], ['g', ' />']],
  [['t', '    '], ['g', '</Layout>']],
  [['t', '  );']],
  [['t', '}']],
];

function SceneCode() {
  return (
    <div className={styles.sceneCode}>
      <div className={styles.editor}>
        <div className={styles.tabs}>
          <span className={styles.tabActive}>Portfolio.jsx</span>
          <span>ui/index.js</span>
        </div>
        <pre className={styles.code}>
          {codeLines.map((line, i) => (
            <span key={i} className={styles.line} style={{ '--d': `${0.15 + i * 0.09}s` }}>
              <span className={styles.ln}>{i + 1}</span>
              {line.map(([type, text], j) => (
                <span key={j} className={styles[`tok_${type}`]}>{text}</span>
              ))}
            </span>
          ))}
        </pre>
      </div>
      <div className={styles.preview}>
        <div className={styles.pvHero}>
          <span className={styles.pvTitle} />
          <span className={styles.pvSub} />
          <span className={styles.pvBtn} />
        </div>
        <div className={styles.pvCards}>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ '--d': `${1 + i * 0.15}s` }} />
          ))}
        </div>
        <span className={styles.pvBadge}>✓ Lighthouse 100</span>
      </div>
    </div>
  );
}

function SceneUX() {
  return (
    <div className={styles.sceneUX}>
      <div className={styles.canvas}>
        <div className={styles.frame}>
          <span className={styles.wfNav} />
          <div className={styles.wfHero}>
            <span />
            <span />
            <span />
          </div>
          <div className={styles.wfCards}>
            <span />
            <span />
            <span />
          </div>
          <div className={styles.selection}>
            <i /><i /><i /><i />
            <b>Hero · 1200 × 420</b>
          </div>
        </div>
        <svg className={styles.cursor} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 3l16 7-7 2-2 7z" fill="#fff" stroke="#07090d" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      </div>
      <div className={styles.inspector}>
        <p className={styles.inspTitle}>Design</p>
        {['Layout', 'Spacing', 'Radius', 'Fill'].map((row, i) => (
          <div key={row} className={styles.inspRow} style={{ '--d': `${0.4 + i * 0.12}s` }}>
            <span>{row}</span>
            <b>{['Auto', '24', '16', ''][i]}{i === 3 && <em />}</b>
          </div>
        ))}
        <div className={styles.inspSwatches}>
          {['#22d3ee', '#818cf8', '#c084fc', '#e7ebf2'].map((c) => <span key={c} style={{ background: c }} />)}
        </div>
      </div>
    </div>
  );
}

function SceneBrand() {
  return (
    <div className={styles.sceneBrand}>
      <div className={styles.logoCard}>
        {/* the round CV mark, traced from CV Logo.ai */}
        <svg viewBox="0 0 145.2 145.2" className={styles.logoMark} role="img" aria-label="Christian Villareal logo">
          <path
            fillRule="evenodd"
            d="M72.6 7.73C36.83 7.73 7.73 36.83 7.73 72.6C7.73 108.37 36.83 137.48 72.6 137.48C108.37 137.48 137.47 108.37 137.47 72.6C137.47 36.83 108.37 7.73 72.6 7.73M72.6 144.2C33.12 144.2 1 112.08 1 72.6C1 33.12 33.12 1 72.6 1C112.08 1 144.2 33.12 144.2 72.6C144.2 112.08 112.08 144.2 72.6 144.2M108.96 45.21L72.62 108.15L68.01 100.17L72.83 91.57L77.25 83.69L98.84 45.21L89.78 45.21L68.26 83.69L63.86 91.57L63.46 92.28L58.99 100.28L63.53 108.16L68.07 116.03L72.62 123.91L95.84 83.69L118.05 45.21ZM81.99 45.21L72.85 45.21L54.42 76.7L40.78 53.09L51.4 53.09L52.46 51.24L55.93 45.23L55.93 45.21L27.15 45.21L54.41 92.44L54.43 92.4L58.96 84.55L59.46 83.69Z"
          />
        </svg>
        <span className={styles.brandName}>Studio Mark</span>
      </div>
      <div className={styles.brandSide}>
        <div className={styles.palette}>
          {['#07090d', '#22d3ee', '#818cf8', '#c084fc', '#e7ebf2'].map((c, i) => (
            <span key={c} style={{ background: c, '--d': `${0.5 + i * 0.1}s` }}>
              <em>{c}</em>
            </span>
          ))}
        </div>
        <div className={styles.typeSpec}>
          <span className={styles.aa}>Aa</span>
          <span>
            <b>Space Grotesk</b>
            <em>Display · 600</em>
          </span>
        </div>
      </div>
    </div>
  );
}

function SceneApp() {
  return (
    <div className={styles.sceneApp}>
      {[0, 1, 2].map((i) => (
        <div key={i} className={`${styles.phone} ${i === 1 ? styles.phoneMain : ''}`} style={{ '--d': `${0.15 + i * 0.12}s` }}>
          <span className={styles.notch} />
          <span className={styles.appHeader} />
          <span className={styles.appCard} />
          <span className={styles.appRow} />
          <span className={styles.appRow} />
          <span className={styles.appRowShort} />
          <span className={styles.appTab} />
        </div>
      ))}
      <div className={styles.toast}>
        <span className={styles.toastIcon}>✓</span>
        <span>
          <b>Build succeeded</b>
          <em>iOS & Android · v1.4.0</em>
        </span>
      </div>
      <div className={styles.terminal}>
        <span>$</span> npm run build:mobile
      </div>
    </div>
  );
}

const scenes = [SceneCode, SceneUX, SceneBrand, SceneApp];

/* ---------------- Keyboard (real layout, backlit on boot) ---------------- */

const k = (label, w = 1) => ({ label, w });
const chars = (s) => s.split(' ').map((c) => k(c));

const KEY_ROWS = [
  { fn: true, keys: [k('esc', 1.5), ...Array.from({ length: 12 }, (_, i) => k(`F${i + 1}`)), k('', 1)] },
  { keys: [...chars('` 1 2 3 4 5 6 7 8 9 0 - ='), k('delete', 1.5)] },
  { keys: [k('tab', 1.5), ...chars('Q W E R T Y U I O P [ ]'), k('\\')] },
  { keys: [k('caps', 1.8), ...chars("A S D F G H J K L ; '"), k('return', 1.8)] },
  { keys: [k('shift', 2.35), ...chars('Z X C V B N M , . /'), k('shift', 2.35)] },
  { keys: [k('fn'), k('ctrl'), k('opt'), k('cmd', 1.25), k('', 5.1), k('cmd', 1.25), k('opt'), k('◀'), k('arrows'), k('▶')] },
];

const Keyboard = React.memo(function Keyboard() {
  return (
    <div className={styles.keyboard}>
      {KEY_ROWS.map((row, r) => (
        <div key={r} className={`${styles.keyRow} ${row.fn ? styles.fnRow : ''}`}>
          {row.keys.map((key, i) =>
            key.label === 'arrows' ? (
              <div key={i} className={styles.arrowStack}>
                <span className={styles.key}><em>▲</em></span>
                <span className={styles.key}><em>▼</em></span>
              </div>
            ) : (
              <span key={i} className={styles.key} style={{ flexGrow: key.w }}>
                <em className={key.label.length > 1 ? styles.small : ''}>{key.label}</em>
              </span>
            )
          )}
        </div>
      ))}
    </div>
  );
});

/* ---------------- Main component ---------------- */

function LaptopShowcase() {
  const wrapRef = useRef(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    let frame = null;
    let last = -2;

    const update = () => {
      frame = null;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = clamp(-rect.top / total);

      const open = ease(range(p, 0.04, 0.32));
      const boot = range(p, 0.3, SLIDES_START);
      const sp = range(p, SLIDES_START, SLIDES_END);

      el.style.setProperty('--p', p.toFixed(4));
      el.style.setProperty('--open', open.toFixed(4));
      el.style.setProperty('--boot', boot.toFixed(4));
      el.style.setProperty('--intro', (1 - range(p, 0.02, 0.14)).toFixed(4));
      el.style.setProperty('--sp', sp.toFixed(4));

      const idx = p < SLIDES_START ? -1 : Math.min(featured.length - 1, Math.floor(sp * featured.length));
      if (idx !== last) {
        last = idx;
        setActive(idx);
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Scroll-as-navigation: once the screen is on, ONE scroll gesture moves exactly ONE slide
  useScrollSlider(wrapRef, { edges: SLIDE_EDGES, anchors: SLIDE_ANCHORS });

  const current = featured[Math.max(active, 0)];

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <div className={styles.stage}>
        <div className="grid-bg" aria-hidden="true" />
        <div className={styles.halo} aria-hidden="true" />

        {/* Intro copy — fades away as the lid opens */}
        <div className={styles.intro}>
          <p className={styles.eyebrow}>{'// what I build'}</p>
          <h2 className={styles.introTitle}>
            Let me open up <span className="gradient-text">my workspace.</span>
          </h2>
          <p className={styles.scrollHint}>
            <span className={styles.mouse}><span /></span>
            Scroll to open
          </p>
        </div>

        {/* 3D laptop */}
        <div className={styles.scene} aria-hidden="true">
          <div className={styles.laptop}>
            <div className={styles.lid}>
              {/* physical thickness: back panel sits behind the screen, edges close the gap */}
              <div className={styles.lidBack}>
                <svg viewBox="0 0 48 48" className={styles.lidLogo}>
                  <defs>
                    <linearGradient id="lidLogoGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop stopColor="#f4f7fb" />
                      <stop offset=".5" stopColor="#8d96a6" />
                      <stop offset="1" stopColor="#dfe5ee" />
                    </linearGradient>
                  </defs>
                  <path d="M20 16 A10 10 0 1 0 20 32 M25 16 L30 32 L35 16" fill="none" stroke="url(#lidLogoGrad)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className={styles.lidEdgeTop} />
              <div className={styles.lidEdgeLeft} />
              <div className={styles.lidEdgeRight} />

              <div className={styles.screenFace}>
                <span className={styles.camera}><i /></span>
                <div className={styles.glass} />
                <div className={styles.display}>
                  <div className={styles.screenGlare} />
                  <div className={styles.screenContent}>
                    <div className={styles.topbar}>
                      <span className={styles.dots}><i /><i /><i /></span>
                      <span className={styles.url}>
                        <svg viewBox="0 0 16 16" width="10" height="10"><path d="M5 7V5a3 3 0 016 0v2M4 7h8v6H4z" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
                        {active < 0 ? 'christian.dev' : current.url}
                      </span>
                      <span className={styles.topbarRight} />
                    </div>

                    <div className={styles.scenes}>
                      <div className={`${styles.boot} ${active < 0 ? styles.on : ''}`}>
                        <span className={styles.bootLogo}>CV</span>
                        <span className={styles.bootBar}><i /></span>
                      </div>
                      {scenes.map((Scene, i) => (
                        <div key={i} className={`${styles.sceneSlot} ${active === i ? styles.on : ''} ${active > i ? styles.past : ''}`}>
                          <Scene />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.base}>
              <div className={styles.lightSpill} />
              <div className={styles.hinge} />
              <div className={`${styles.speaker} ${styles.speakerL}`} />
              <div className={`${styles.speaker} ${styles.speakerR}`} />
              <Keyboard />
              <div className={styles.trackpad} />
              <div className={styles.lip} />
              <div className={styles.sideL} />
              <div className={styles.sideR} />
            </div>
          </div>
          <div className={styles.shadow} />
          <div className={styles.contactShadow} />
        </div>

        {/* Caption for the active featured service */}
        <div className={`${styles.caption} ${active >= 0 ? styles.captionOn : ''}`}>
          <div className={styles.captionHead}>
            <span className={styles.captionIcon} key={active}>
              <ServiceIcon name={current.icon} size={30} className="animate" />
            </span>
            <span className={styles.captionMeta}>
              Featured service · {String(Math.max(active, 0) + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}
            </span>
          </div>
          <h3 className={styles.captionTitle} key={`t${active}`}>{current.title}</h3>
          <p className={styles.captionText} key={`p${active}`}>{current.text}</p>
          <div className={styles.rail} aria-hidden="true">
            {featured.map((f, i) => (
              <span key={f.title} className={i <= active ? styles.railOn : ''} />
            ))}
          </div>
          <p className={styles.scrollHintSmall} aria-hidden="true">
            <span className={styles.mouseSmall}><span /></span>
            {active < featured.length - 1 ? 'Scroll for the next service' : 'Keep scrolling to continue'}
          </p>
          <button
            type="button"
            className={styles.captionCta}
            onClick={() => hireMe(current.contact, `Hi Christian, I'm interested in ${current.title}. Here's a bit about my project: `)}
            tabIndex={active >= 0 ? 0 : -1}
          >
            Start a project like this
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17L17 7M17 7H8M17 7V16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default LaptopShowcase;
