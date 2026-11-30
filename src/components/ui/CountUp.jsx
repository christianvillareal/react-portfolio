import React, { useEffect, useRef, useState } from 'react';

/**
 * Counts from 0 to `end` with an ease-out curve when scrolled into view.
 * `end` may start as null (data still loading): the count waits until it arrives,
 * and if it changes later the number glides from its current value to the new one.
 */
function CountUp({ end, duration = 1800, suffix = '' }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const valueRef = useRef(0);
  const seen = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || end == null) return undefined;

    const set = (v) => { valueRef.current = v; setValue(v); };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(end);
      return undefined;
    }

    let frame;
    const run = () => {
      const from = valueRef.current;
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min((now - t0) / duration, 1);
        set(Math.round(from + (end - from) * (1 - Math.pow(1 - p, 4))));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    if (seen.current) {
      run();
      return () => cancelAnimationFrame(frame);
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        seen.current = true;
        run();
      },
      { threshold: 0.4 }
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [end, duration]);

  return (
    <span ref={ref}>
      {value}
      {suffix}
    </span>
  );
}

export default CountUp;
