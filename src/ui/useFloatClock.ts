import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * A ~30 fps clock for the floating 3D views, plus an eased pointer tilt.
 * `t` is seconds since mount; under reduced motion it is fixed far enough
 * along that every entrance has finished, and nothing re-renders.
 * The loop also pauses while the page is hidden.
 */
export function useFloatClock(): {
  t: number;
  reduced: boolean;
  tilt: { x: number; y: number };
  pointer: { onPointerMove: (e: PointerEvent<Element>) => void; onPointerLeave: () => void };
} {
  const reduced = useReducedMotion() ?? false;
  const [t, setT] = useState(reduced ? 30 : 0);
  const mouse = useRef({ x: 0, y: 0 });
  const tilt = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reduced) {
      setT(30);
      return;
    }
    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let prev = performance.now();
    const tick = (now: number): void => {
      // time stops while the tab is hidden, so nothing jumps on return
      elapsed += Math.min(100, now - prev);
      prev = now;
      if (now - last > 32) {
        last = now;
        tilt.current.x += (mouse.current.x - tilt.current.x) * 0.12;
        tilt.current.y += (mouse.current.y - tilt.current.y) * 0.12;
        setT(elapsed / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  return {
    t,
    reduced,
    tilt: tilt.current,
    pointer: {
      onPointerMove: (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mouse.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
      },
      onPointerLeave: () => {
        mouse.current = { x: 0, y: 0 };
      },
    },
  };
}

export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
export const easeOut = (x: number): number => 1 - Math.pow(1 - clamp01(x), 3);
