import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRightIcon, ArrowRightIcon } from '@heroicons/react/24/solid';
import { startNeonDrift } from './phone/neonDrift';
import CustomButton from './CustomButton';
import { hireMe, scrollToSection } from '../utils/cta';
import useScrollSlider from '../hooks/useScrollSlider';
import styles from '../css/PhoneShowcase.module.css';

/*
 * Scroll-driven mobile showcase.
 *  0.00 – 0.24  phone spins in from its back (camera module) to the front
 *  0.18 – 0.26  screen powers on → lock screen
 *  0.36 – 0.44  phone rotates to landscape → live mini-game ("Neon Drift")
 *  0.66 – 0.74  back to portrait → mobile app
 * Once the phone is on, each scroll gesture steps exactly one screen (lock → game → app).
 */

const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);
const range = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// slide ranges (scroll progress) and where each one comes to rest.
// The first rest point is the phone showing its back, so ONE scroll plays the whole
// spin-in and lands on the lock screen (no long manual scroll to turn it around).
const SLIDE_EDGES = [0, 0.26, 0.38, 0.7, 0.98];
const SLIDE_ANCHORS = [0, 0.31, 0.55, 0.86];
// touches on the game while it is being played steer the ship, not the page
const NO_SWIPE = '[data-no-swipe]';

const LAYERS = 14; // stacked rounded slabs = the titanium frame

const captions = {
  lock: {
    eyebrow: '// mobile',
    title: ['Games & apps that', 'feel native.'],
    text: 'From the first tap to the last frame, I design and build mobile experiences people want to keep in their pocket.',
    chips: ['iOS', 'Android', 'Cross-platform'],
    cta: 'Plan my mobile project',
    msg: "Hi Christian, I'd like to talk about a mobile project. Here's the idea: ",
  },
  game: {
    eyebrow: '// 01 — mobile games',
    title: ['Games with', 'game feel.'],
    text: 'Tight game loops, juicy hit feedback, particle effects and touch controls tuned for thumbs — running smooth at 60fps.',
    chips: ['Game loops', 'Particle FX', 'Touch controls', 'Canvas / WebGL'],
    cta: 'Discuss a game idea',
    msg: "Hi Christian, I have a mobile game idea I'd love to discuss: ",
  },
  app: {
    eyebrow: '// 02 — mobile apps',
    title: ['Apps that feel', 'effortless.'],
    text: 'Pixel-perfect interfaces with fluid motion, clean architecture and real-world data — designed and built end to end.',
    chips: ['UI/UX design', 'Fluid animation', 'API integration', 'Store-ready'],
    cta: 'Plan my app',
    msg: "Hi Christian, I'd like to build a mobile app. Here's what it should do: ",
  },
};

/* ---------------- Screens ---------------- */

function LockScreen() {
  return (
    <div className={styles.lock}>
      <div className={styles.wallpaper} />
      <div className={styles.lockTop}>
        <span className={styles.lockDate}>Thursday, 26 November</span>
        <span className={styles.lockTime}>9:41</span>
      </div>
      <div className={styles.lockNotif}>
        <span className={styles.notifIcon}>CV</span>
        <span className={styles.notifBody}>
          <b>Christian <em>now</em></b>
          <span>Ready to build your next game or app? 🚀</span>
        </span>
      </div>
      <div className={styles.lockBottom}>
        <span className={styles.lockBtn}>
          <svg viewBox="0 0 24 24" width="14" height="14"><path d="M9 2h6v3l-2 3v12a1 1 0 01-2 0V8L9 5z" fill="currentColor" /></svg>
        </span>
        <span className={styles.homeBar} />
        <span className={styles.lockBtn}>
          <svg viewBox="0 0 24 24" width="14" height="14"><rect x="3" y="7" width="18" height="13" rx="3" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="13.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
        </span>
      </div>
    </div>
  );
}

function GameScreen({ running }) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [gameMode, setGameMode] = useState('demo');

  useEffect(() => {
    if (!running || !canvasRef.current) return undefined;
    setGameMode('demo');
    const engine = startNeonDrift(canvasRef.current, { onMode: setGameMode });
    engineRef.current = engine;
    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [running]);

  const tag = {
    demo: 'NEON DRIFT · tap to play',
    play: 'drag to steer · auto-fire',
    over: 'NEON DRIFT · game over',
  }[gameMode];

  return (
    <div className={`${styles.gameLayer} ${gameMode !== 'demo' ? styles.playing : ''}`} data-no-swipe={gameMode !== 'demo' ? '' : undefined}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        role="img"
        aria-label="Neon Drift — a playable mini game. Tap to play, drag to steer."
      />
      <span className={styles.gameTag}>{tag}</span>
      {gameMode === 'demo' && (
        <>
          <div className={styles.joystick}><i /></div>
          <div className={styles.fireBtn}>FIRE</div>
        </>
      )}
      {gameMode !== 'demo' && (
        <button
          type="button"
          className={styles.exitBtn}
          onClick={() => engineRef.current?.exit()}
          aria-label="Exit game"
        >
          ✕
        </button>
      )}
    </div>
  );
}

function AppScreen() {
  const rings = [
    { r: 38, color: '#f472b6', pct: 0.82 },
    { r: 29, color: '#34d399', pct: 0.64 },
    { r: 20, color: '#22d3ee', pct: 0.9 },
  ];
  const bars = [0.45, 0.7, 0.55, 0.9, 0.65, 0.8, 0.5];

  return (
    <div className={styles.app}>
      <div className={styles.statusBar}>
        <span>9:41</span>
        <span className={styles.statusIcons}>
          <i /><i /><i />
          <b />
        </span>
      </div>

      <div className={styles.appHead}>
        <span>
          <em>Good morning,</em>
          <b>Alex 👋</b>
        </span>
        <span className={styles.avatar}>A</span>
      </div>

      <div className={styles.ringCard}>
        <svg viewBox="0 0 100 100" className={styles.rings}>
          {rings.map((ring, i) => {
            const c = 2 * Math.PI * ring.r;
            return (
              <g key={ring.r}>
                <circle cx="50" cy="50" r={ring.r} stroke={ring.color} strokeOpacity=".18" strokeWidth="7" fill="none" />
                <circle
                  cx="50" cy="50" r={ring.r}
                  stroke={ring.color} strokeWidth="7" fill="none" strokeLinecap="round"
                  strokeDasharray={c}
                  style={{ '--c': c, '--off': c * (1 - ring.pct), animationDelay: `${0.2 + i * 0.15}s` }}
                  transform="rotate(-90 50 50)"
                />
              </g>
            );
          })}
        </svg>
        <div className={styles.ringStats}>
          <span><i style={{ background: '#f472b6' }} />Move <b>520 kcal</b></span>
          <span><i style={{ background: '#34d399' }} />Exercise <b>38 min</b></span>
          <span><i style={{ background: '#22d3ee' }} />Stand <b>11 / 12</b></span>
        </div>
      </div>

      <div className={styles.statRow}>
        <div className={styles.statCard}>
          <em>Steps</em>
          <b>8,432</b>
          <span className={styles.spark}>
            <svg viewBox="0 0 60 20"><path d="M0 16 L10 12 L20 14 L30 6 L40 9 L50 3 L60 5" fill="none" stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" pathLength="1" /></svg>
          </span>
        </div>
        <div className={styles.statCard}>
          <em>Heart</em>
          <b>72 <small>bpm</small></b>
          <span className={styles.heart}>♥</span>
        </div>
      </div>

      <div className={styles.chartCard}>
        <div className={styles.chartHead}>
          <b>This week</b>
          <em>+12%</em>
        </div>
        <div className={styles.bars}>
          {bars.map((h, i) => (
            <span key={i} style={{ '--h': h, animationDelay: `${0.5 + i * 0.07}s` }} className={i === 3 ? styles.barActive : ''} />
          ))}
        </div>
        <div className={styles.days}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}
        </div>
      </div>

      <div className={styles.tabBar}>
        {['M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z', 'M4 19V9M10 19V5M16 19v-7M22 19H2', 'M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z', 'M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0'].map((d, i) => (
          <span key={i} className={i === 0 ? styles.tabActive : ''}>
            <svg viewBox="0 0 24 24" width="18" height="18"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
        ))}
      </div>

      <div className={styles.appToast}>
        <span>🏆</span>
        <span><b>Goal reached!</b> 8k steps before 10am</span>
      </div>
    </div>
  );
}

/* ---------------- Main ---------------- */

function PhoneShowcase() {
  const wrapRef = useRef(null);
  const [mode, setMode] = useState('lock');

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    let frame = null;
    let lastMode = '';

    const update = () => {
      frame = null;
      const rect = el.getBoundingClientRect();
      const p = clamp(-rect.top / (rect.height - window.innerHeight));

      const spin = ease(range(p, 0.02, 0.24));
      const land = ease(range(p, 0.36, 0.44)) - ease(range(p, 0.66, 0.74));

      const ry = 200 - spin * 218 + land * 14;   // back → front (-18°) → ~-4° in landscape
      const rx = 14 - spin * 6 - land * 4;
      const rz = -90 * land;

      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--ryn', ry.toFixed(2));
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--rz', `${rz.toFixed(2)}deg`);
      el.style.setProperty('--spin', spin.toFixed(4));
      el.style.setProperty('--land', land.toFixed(4));
      el.style.setProperty('--power', range(p, 0.18, 0.26).toFixed(4));
      // entrance runs while the section scrolls INTO view, so it's fully in by the time it pins
      const vh = window.innerHeight;
      el.style.setProperty('--enter', ease(clamp((vh - rect.top) / (vh * 0.85))).toFixed(4));

      const m = p < 0.38 ? 'lock' : p < 0.7 ? 'game' : 'app';
      if (m !== lastMode) {
        lastMode = m;
        setMode(m);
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

  useScrollSlider(wrapRef, { edges: SLIDE_EDGES, anchors: SLIDE_ANCHORS, ignore: NO_SWIPE });

  const cap = captions[mode];
  const steps = ['lock', 'game', 'app'];

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <div className={styles.stage}>
        <div className={styles.halo} aria-hidden="true" />

        {/* Caption */}
        <div className={styles.copy}>
          <p className={styles.eyebrow} key={`e-${mode}`}>{cap.eyebrow}</p>
          <h2 className={styles.title} key={`t-${mode}`}>
            {cap.title[0]} <span className="gradient-text">{cap.title[1]}</span>
          </h2>
          <p className={styles.text} key={`p-${mode}`}>{cap.text}</p>
          <ul className={styles.chips} key={`c-${mode}`}>
            {cap.chips.map((c, i) => (
              <li key={c} style={{ animationDelay: `${0.15 + i * 0.07}s` }}>{c}</li>
            ))}
          </ul>
          <div className={styles.ctaRow} key={`a-${mode}`}>
            <CustomButton text={cap.cta} Icon={ArrowUpRightIcon} onClick={() => hireMe('other', cap.msg)} />
            <CustomButton text="View my work" Icon={ArrowRightIcon} variant="ghost" onClick={() => scrollToSection('projects')} />
          </div>
          <div className={styles.steps}>
            {steps.map((s, i) => (
              <span key={s} className={mode === s ? styles.stepOn : ''}>
                <i>{String(i + 1).padStart(2, '0')}</i>
                {['Intro', 'Games', 'Apps'][i]}
              </span>
            ))}
          </div>
          <p className={styles.scrollHint} aria-hidden="true">
            <span className={styles.mouse}><span /></span>
            {mode === 'app' ? 'Keep scrolling to continue' : mode === 'game' ? 'Tap the screen to play · scroll for apps' : 'Scroll to see it in action'}
          </p>
        </div>

        {/* 3D phone */}
        <div className={styles.phoneScene}>
          <div className={styles.floater}>
            <div className={styles.phone}>
              {/* titanium frame: stacked rounded slabs */}
              {Array.from({ length: LAYERS }, (_, i) => (
                <div key={i} className={styles.layer} style={{ '--z': i / (LAYERS - 1) - 0.5 }} />
              ))}

              {/* side buttons */}
              <span className={`${styles.btn} ${styles.btnAction}`} />
              <span className={`${styles.btn} ${styles.btnVolUp}`} />
              <span className={`${styles.btn} ${styles.btnVolDown}`} />
              <span className={`${styles.btn} ${styles.btnPower}`} />

              {/* back */}
              <div className={styles.back}>
                <div className={styles.camModule}>
                  <span className={`${styles.lens} ${styles.lens1}`} />
                  <span className={`${styles.lens} ${styles.lens2}`} />
                  <span className={`${styles.lens} ${styles.lens3}`} />
                  <span className={styles.flash} />
                  <span className={styles.lidar} />
                </div>
                <span className={styles.backLogo}>CV</span>
              </div>

              {/* front */}
              <div className={styles.front}>
                <div className={styles.screen}>
                  <div className={`${styles.screenLayer} ${mode === 'lock' ? styles.on : ''}`}>
                    <LockScreen />
                  </div>
                  <div className={`${styles.screenLayer} ${styles.landscape} ${mode === 'game' ? styles.on : ''}`}>
                    <GameScreen running={mode === 'game'} />
                  </div>
                  <div className={`${styles.screenLayer} ${mode === 'app' ? styles.on : ''}`}>
                    <AppScreen />
                  </div>
                  <span className={styles.island}><i /></span>
                  <div className={styles.glass} />
                  <div className={styles.off} />
                </div>
              </div>
            </div>
          </div>
          <div className={styles.shadow} />
        </div>
      </div>
    </div>
  );
}

export default PhoneShowcase;
