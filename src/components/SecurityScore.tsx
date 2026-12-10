import { motion } from 'framer-motion';
import { cn, scoreTone, tint } from '@/lib/format';

const STROKE: Record<ReturnType<typeof scoreTone>, string> = {
  ok: 'rgb(var(--c-ok))',
  warn: 'rgb(var(--c-warn))',
  bad: 'rgb(var(--sev-critical))',
  none: 'rgb(var(--c-line-solid))',
};

/**
 * The security score as a radial gauge. Null means there is nothing to score
 * yet - it says AWAITING SCAN rather than drawing a number.
 */
export function SecurityScore({ score, size = 168, caption }: { score: number | null; size?: number; caption?: string }): JSX.Element {
  const tone = scoreTone(score);
  const r = size / 2 - 10;
  const circumference = 2 * Math.PI * r;
  // A 270° arc, opening at the bottom.
  const arc = circumference * 0.75;
  const value = score === null ? 0 : Math.max(0, Math.min(100, score)) / 100;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={score === null ? 'Security score: awaiting scan' : `Security score ${Math.round(score)} out of 100`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="rotate-[135deg]">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(255 255 255 / 0.07)" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${arc} ${circumference}`} />
        {/* tick marks every 10 points */}
        {Array.from({ length: 11 }, (_, i) => {
          const angle = (i / 10) * 270 * (Math.PI / 180);
          const x1 = size / 2 + Math.cos(angle) * (r - 12);
          const y1 = size / 2 + Math.sin(angle) * (r - 12);
          const x2 = size / 2 + Math.cos(angle) * (r - 16);
          const y2 = size / 2 + Math.sin(angle) * (r - 16);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgb(255 255 255 / 0.18)" strokeWidth={1} />;
        })}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={STROKE[tone]}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={`${arc} ${circumference}`}
          initial={{ strokeDashoffset: arc }}
          animate={{ strokeDashoffset: arc * (1 - value) }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ filter: score === null ? undefined : `drop-shadow(0 0 6px ${tint(STROKE[tone], 0.40)})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {score === null ? (
          <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">Awaiting<br />scan</span>
        ) : (
          <>
            <span className={cn('font-display text-[40px] font-semibold leading-none tracking-tight tabular', tone === 'ok' ? 'text-ok' : tone === 'warn' ? 'text-warn' : 'text-bad')}>
              {Math.round(score)}
            </span>
            <span className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">/ 100</span>
          </>
        )}
        {caption && <span className="mt-1.5 max-w-[70%] text-[10.5px] leading-tight text-ink-faint">{caption}</span>}
      </div>
    </div>
  );
}
