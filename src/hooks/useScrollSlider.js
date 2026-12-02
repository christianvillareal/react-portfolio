import { useEffect } from 'react';

const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b);

/*
 * Turns part of a tall, sticky scroll section into a slider driven by scrolling.
 *
 * `edges`   N+1 progress values (0–1 through the section) that bound N slides.
 * `anchors` optional progress value each slide rests on (defaults to the middle).
 * `ignore`  optional CSS selector; touches that start inside it are left alone
 *           (e.g. a game canvas that needs drag input).
 *
 * Inside the slide range one gesture (wheel flick, trackpad swipe incl. its inertia,
 * touch swipe, arrow / page key) glides exactly one slide. On the first / last slide
 * the gesture is released and the page scrolls on normally.
 */
export default function useScrollSlider(wrapRef, { edges, anchors, ignore }) {
  const key = `${edges.join(',')}|${anchors ? anchors.join(',') : ''}|${ignore || ''}`;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;

    const N = edges.length - 1;
    const START = edges[0];
    const END = edges[N];
    const rest = anchors || edges.slice(0, N).map((e, i) => (e + edges[i + 1]) / 2);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GESTURE_GAP = 220; // ms of silence that marks the start of a new gesture

    let anchored = -1;     // slide we're on / gliding to (-1 = none, read it from the scroll position)
    let animEnd = 0;       // glides end on the clock, so slow / dropped frames never lock input
    let consumed = false;  // is the current wheel gesture being handled by the slider?
    let lastWheel = 0;
    let tween = null;
    const isAnimating = () => performance.now() < animEnd;

    const geo = () => ({
      top: el.getBoundingClientRect().top + window.scrollY,
      total: el.offsetHeight - window.innerHeight,
    });
    // unclamped, so 'above the section' (< 0) and 'below it' (> 1) are never mistaken for the edges
    const progress = () => {
      const { top, total } = geo();
      return (window.scrollY - top) / total;
    };
    const inZone = (p) => p >= START && p <= END;
    const idxAt = (p) => {
      for (let i = N - 1; i > 0; i -= 1) if (p >= edges[i]) return i;
      return 0;
    };
    const anchorY = (i) => {
      const { top, total } = geo();
      return top + rest[i] * total;
    };

    const glideTo = (y) => {
      cancelAnimationFrame(tween);
      const from = window.scrollY;
      const dist = y - from;
      // longer trips (e.g. the whole lid opening) get a little more time
      const dur = reduce ? 0 : clamp(650 + (Math.abs(dist) / window.innerHeight) * 260, 700, 1150);
      const t0 = performance.now();
      animEnd = t0 + dur;
      const step = (now) => {
        const t = dur ? Math.min((now - t0) / dur, 1) : 1;
        const e = 1 - Math.pow(1 - t, 3);
        window.scrollTo({ top: from + dist * e, behavior: 'instant' });
        if (t < 1) tween = requestAnimationFrame(step);
      };
      if (dur) tween = requestAnimationFrame(step);
      else window.scrollTo({ top: y, behavior: 'instant' });
    };

    // returns true when the slider handled the move, false to let the page scroll
    const navigate = (dir) => {
      const p = progress();
      if (!inZone(p) || !dir) return false;
      // trust our own record of the current slide (the scroll position may still be
      // mid-glide on a slow device); only read it from the position when we have none
      let target;
      if (anchored >= 0) {
        target = anchored + dir;
      } else {
        // arrived from outside / between slides: go to the next resting point in the
        // direction of the gesture (never glide backwards against the scroll)
        const EPS = 0.004;
        if (dir > 0) target = rest.findIndex((a) => a > p + EPS);
        else {
          target = -1;
          for (let i = N - 1; i >= 0; i -= 1) if (rest[i] < p - EPS) { target = i; break; }
        }
      }
      if (target < 0 || target >= N) return false; // first/last slide → release
      anchored = target;
      glideTo(anchorY(target));
      return true;
    };

    /* ---- wheel / trackpad ---- */
    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // pinch-zoom / sideways
      const now = performance.now();
      const newGesture = now - lastWheel > GESTURE_GAP;
      lastWheel = now;

      if (isAnimating()) { e.preventDefault(); return; } // swallow inertia mid-glide
      const p = progress();
      if (!inZone(p)) { consumed = false; anchored = -1; return; }

      // a new gesture moves one slide; a gesture that slid in from outside settles first
      if (newGesture || anchored < 0) consumed = navigate(Math.sign(e.deltaY));
      if (consumed) e.preventDefault(); // rest of this gesture's inertia is ignored
    };

    /* ---- touch ---- */
    let startY = null;
    let decided = false;
    let touchConsumed = false;
    const onTouchStart = (e) => {
      if (ignore && e.target.closest && e.target.closest(ignore)) { startY = null; return; }
      startY = e.touches[0].clientY;
      decided = false;
      touchConsumed = false;
    };
    const onTouchMove = (e) => {
      if (startY === null) return;
      if (!decided) {
        const dy = startY - e.touches[0].clientY;
        if (Math.abs(dy) < 10) return;
        decided = true;
        touchConsumed = isAnimating() || navigate(Math.sign(dy));
      }
      if (touchConsumed && e.cancelable) e.preventDefault();
    };
    const onTouchEnd = () => { startY = null; };

    /* ---- keyboard ---- */
    const KEYS = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 };
    const onKey = (e) => {
      const dir = KEYS[e.key];
      if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = e.target.tagName;
      if (e.target.isContentEditable || /INPUT|TEXTAREA|SELECT|BUTTON/.test(tag)) return;
      if (!inZone(progress())) return;
      if (isAnimating()) { e.preventDefault(); return; }
      if (navigate(e.shiftKey && e.key === ' ' ? -1 : dir)) e.preventDefault();
    };

    // forget the remembered slide when the visitor moves some other way
    // (left the slider, dragged the scrollbar, clicked a nav link…)
    const onScroll = () => {
      if (isAnimating()) return;
      const p = progress();
      if (!inZone(p) || (anchored >= 0 && idxAt(p) !== anchored)) anchored = -1;
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(tween);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
    // edges / anchors are captured through `key`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wrapRef, key]);
}
