import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/utils/pointer';

/**
 * Counts a number up on mount and on change. Writes React state at most once
 * per frame and stops as soon as it lands — a KPI card should animate once,
 * not run a loop for the life of the page.
 */
export function useCountUp(target: number, durationMs = 900, decimals = 0): number {
  const [value, setValue] = useState(() => (prefersReducedMotion() ? target : 0));
  const fromRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setValue(target);
      return;
    }
    const from = fromRef.current;
    const start = performance.now();
    let frame = 0;

    const step = (now: number): void => {
      const t = Math.min(1, (now - start) / durationMs);
      // easeOutExpo — fast arrival, gentle settle
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const next = from + (target - from) * eased;
      setValue(Number(next.toFixed(decimals)));
      if (t < 1) frame = requestAnimationFrame(step);
      else fromRef.current = target;
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs, decimals]);

  return value;
}
