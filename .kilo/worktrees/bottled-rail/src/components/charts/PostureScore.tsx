import { useCountUp } from '@/hooks/useCountUp';
import { cn } from '@/utils/cn';

/**
 * The posture score gauge.
 *
 * Hand-drawn SVG rather than a chart library: it is one number, so the job is
 * a hero figure with a magnitude ring around it, not a plot. The tick ring
 * gives the ring a scale to be read against instead of a bare arc.
 */
export function PostureScore({
  score,
  delta,
  grade,
  size = 208,
  label = 'Security Posture',
}: {
  score: number;
  delta: number;
  grade: string;
  size?: number;
  label?: string;
}): JSX.Element {
  const animated = useCountUp(score, 1_100);
  const stroke = 10;
  const radius = (size - stroke * 2) / 2 - 10;
  const circumference = 2 * Math.PI * radius;
  const dash = (animated / 100) * circumference;
  const center = size / 2;

  const tone = score >= 80 ? '#2ee6a8' : score >= 60 ? '#ffe066' : score >= 40 ? '#ff9a3c' : '#ff5c78';

  return (
    <div className="flex flex-col items-center" style={{ width: size }}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          <defs>
            <linearGradient id="posture-arc" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="55%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor={tone} />
            </linearGradient>
          </defs>

          {/* Track */}
          <circle cx={center} cy={center} r={radius} fill="none" stroke="rgba(56,78,110,0.28)" strokeWidth={stroke} />

          {/* Scale ticks — every 10 points */}
          {Array.from({ length: 20 }, (_, i) => {
            const angle = (i / 20) * Math.PI * 2;
            const inner = radius + stroke / 2 + 4;
            const outer = inner + (i % 2 === 0 ? 6 : 3);
            return (
              <line
                key={i}
                x1={center + Math.cos(angle) * inner}
                y1={center + Math.sin(angle) * inner}
                x2={center + Math.cos(angle) * outer}
                y2={center + Math.sin(angle) * outer}
                stroke="rgba(56,78,110,0.5)"
                strokeWidth={1}
              />
            );
          })}

          {/* Value */}
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#posture-arc)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            style={{ filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.35))' }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="flex items-baseline gap-1">
            <span className="mono text-[42px] font-semibold leading-none tracking-tight text-ink">{Math.round(animated)}</span>
            <span className="mono text-sm text-ink-faint">/ 100</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className="rounded border border-hairline/60 px-1.5 py-0.5 text-[11px] font-medium text-ink-muted">
              Grade {grade}
            </span>
            <span className={cn('mono text-[11px]', delta >= 0 ? 'text-state-ok' : 'text-sev-critical')}>
              {delta >= 0 ? '▲' : '▼'} {Math.abs(delta)}
            </span>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] uppercase tracking-[0.12em] text-ink-faint">{label}</p>
    </div>
  );
}
