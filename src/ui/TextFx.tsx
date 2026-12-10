import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/format';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/';

/** Decodes text left to right: each letter cycles random glyphs, then settles. */
export function ScrambleText({ text, delay = 0, duration = 900, className }: { text: string; delay?: number; duration?: number; className?: string }): JSX.Element {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? text : '');
  useEffect(() => {
    if (reduced) {
      setShown(text);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (now: number): void => {
      if (!start) start = now;
      const t = now - start - delay;
      if (t < 0) {
        raf = requestAnimationFrame(tick);
        return;
      }
      const settled = Math.floor((t / duration) * text.length);
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i]!;
        out += i < settled || ch === ' ' || ch === '.' ? ch : i < settled + 4 ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)]! : ' ';
      }
      setShown(out);
      if (settled < text.length) raf = requestAnimationFrame(tick);
      else setShown(text);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, delay, duration, reduced]);
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}

/** Words slide up from behind a mask, one after another. Re-runs when the text changes. */
export function WordReveal({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }): JSX.Element {
  const reduced = useReducedMotion();
  if (reduced) return <span className={className}>{text}</span>;
  return (
    <span className={cn('inline-flex flex-wrap', className)} aria-label={text} key={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="-mb-[0.12em] inline-block overflow-hidden pb-[0.12em] pr-[0.26em] last:pr-0" aria-hidden>
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: delay + i * 0.06, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Counts a figure up from zero when it first shows, and glides when it changes. Non-numeric values render as given. */
export function CountUp({ value, duration = 1.1 }: { value: number; duration?: number }): JSX.Element {
  const reduced = useReducedMotion();
  const decimals = Number.isInteger(value) ? 0 : (String(value).split('.')[1]?.length ?? 1);
  const [shown, setShown] = useState(reduced ? value : 0);
  useEffect(() => {
    if (reduced) {
      setShown(value);
      return;
    }
    const from = shown;
    const controls = animate(from, value, { duration, ease: [0.22, 1, 0.36, 1], onUpdate: setShown });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduced, duration]);
  return <>{shown.toFixed(decimals)}</>;
}
