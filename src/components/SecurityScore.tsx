import { motion, useReducedMotion } from 'framer-motion';
import { cn, scoreTone } from '@/lib/format';
import { CountUp } from '@/ui/TextFx';

const TONE: Record<ReturnType<typeof scoreTone>, string> = {
  ok: 'var(--c-ok)',
  warn: 'var(--c-warn)',
  bad: 'var(--sev-critical)',
  none: 'var(--c-line-solid)',
};

const SEGMENTS = 60;
const SWEEP = 270; // degrees, opening at the bottom

/**
 * The security score as a segmented radial gauge: 60 segments light up to
 * the score, with a glowing marker at the value and a slowly turning outer
 * ring. Null means there is nothing to score yet - it says AWAITING SCAN
 * rather than drawing a number.
 */
export function SecurityScore({ score, size = 176, caption }: { score: number | null; size?: number; caption?: string }): JSX.Element {
  const reduced = useReducedMotion();
  const tone = scoreTone(score);
  const color = `rgb(${TONE[tone]})`;
  const c = size / 2;
  const rOuter = c - 6;
  const rSeg0 = c - 16;
  const rSeg1 = c - 30;
  const value = score === null ? 0 : Math.max(0, Math.min(100, score)) / 100;
  const lit = Math.round(value * SEGMENTS);
  // angle 0 = straight up; the arc runs from -135° to +135°
  const polar = (deg: number, r: number): [number, number] => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [c + Math.cos(a) * r, c + Math.sin(a) * r];
  };
  const markerDeg = -SWEEP / 2 + value * SWEEP;
  const [mx, my] = polar(markerDeg, (rSeg0 + rSeg1) / 2);

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={score === null ? 'Security score: awaiting scan' : `Security score ${Math.round(score)} out of 100`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        <defs>
          <radialGradient id="score-core" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={color} stopOpacity={0.16} />
            <stop offset="1" stopColor={color} stopOpacity={0} />
          </radialGradient>
          <filter id="score-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {score !== null && <circle cx={c} cy={c} r={rSeg1 - 2} fill="url(#score-core)" />}
        {/* a slowly turning dashed ring */}
        <circle cx={c} cy={c} r={rOuter} fill="none" stroke="rgb(var(--c-ink) / 0.14)" strokeDasharray="2 6" className={reduced ? undefined : 'spin-slow'} style={{ transformOrigin: 'center' }} />
        {/* the segments: lit up to the score, in order */}
        {Array.from({ length: SEGMENTS }, (_, i) => {
          const deg = -SWEEP / 2 + ((i + 0.5) / SEGMENTS) * SWEEP;
          const [x0, y0] = polar(deg, rSeg0);
          const [x1, y1] = polar(deg, rSeg1);
          const on = i < lit;
          const major = i % 6 === 0;
          return (
            <motion.line
              key={i}
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              strokeWidth={major ? 3.2 : 2.4}
              strokeLinecap="round"
              initial={reduced ? false : { stroke: 'rgb(var(--c-ink) / 0.1)' }}
              animate={{ stroke: on ? color : 'rgb(var(--c-ink) / 0.1)' }}
              transition={{ delay: reduced ? 0 : 0.2 + i * 0.012, duration: 0.25 }}
            />
          );
        })}
        {/* the marker at the value */}
        {score !== null && (
          <motion.g initial={reduced ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduced ? 0 : 0.2 + lit * 0.012, type: 'spring', stiffness: 300, damping: 18 }} style={{ transformOrigin: `${mx}px ${my}px` }}>
            {!reduced && <circle cx={mx} cy={my} r={9} fill={color} opacity={0.35} className="animate-ping" style={{ transformOrigin: `${mx}px ${my}px`, animationDuration: '2.4s' }} />}
            <circle cx={mx} cy={my} r={5.5} fill={color} filter="url(#score-glow)" />
            <circle cx={mx} cy={my} r={2.2} fill="rgb(var(--c-panel))" />
          </motion.g>
        )}
        {/* 0 and 100 at the ends of the sweep */}
        {[
          [-SWEEP / 2, '0'],
          [SWEEP / 2, '100'],
        ].map(([deg, t]) => {
          const [x, y] = polar(deg as number, rOuter + 2);
          return (
            <text key={t} x={x} y={y + 12} textAnchor="middle" className="fill-ink-faint font-mono" fontSize={9}>
              {t}
            </text>
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {score === null ? (
          <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
            Awaiting
            <br />
            scan
          </span>
        ) : (
          <>
            <span className={cn('font-display text-[42px] font-semibold leading-none tracking-tight tabular', tone === 'ok' ? 'text-ok' : tone === 'warn' ? 'text-warn' : 'text-bad')} style={{ textShadow: `0 0 24px rgb(${TONE[tone]} / 0.35)` }}>
              <CountUp value={Math.round(score)} />
            </span>
            <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">/ 100</span>
          </>
        )}
        {caption && <span className="mt-1.5 max-w-[70%] text-[10.5px] leading-tight text-ink-faint">{caption}</span>}
      </div>
    </div>
  );
}
