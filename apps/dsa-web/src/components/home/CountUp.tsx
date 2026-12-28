import type React from 'react';
import { useEffect, useRef, useState } from 'react';

const DURATION_MS = 900;

/** Runs a whole number up (or down) to its value whenever the value changes. */
export const CountUp: React.FC<{ value: number }> = ({ value }) => {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    fromRef.current = value;
    if (from === value || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let start: number | null = null;
    let frame = requestAnimationFrame(function step(now) {
      start ??= now;
      const progress = Math.min(1, (now - start) / DURATION_MS);
      setShown(Math.round(from + (value - from) * (1 - (1 - progress) ** 4)));
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(frame);
      setShown(value);
    };
  }, [value]);

  return <span className="tabular-nums">{shown}</span>;
};
