import { tint } from '@/lib/format';

/** A circular gauge: `fraction` (0-1) of the ring filled in `color`, `value` in the centre. */
export function RingGauge({ fraction, value, color, size = 84 }: { fraction: number | null; value: string; color: string; size?: number }): JSX.Element {
  const r = size / 2 - 7;
  const c = 2 * Math.PI * r;
  const f = Math.max(0, Math.min(1, fraction ?? 0));
  return (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(var(--c-line) / 0.12)" strokeWidth={6} />
      {fraction !== null && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={`${c * f} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ filter: `drop-shadow(0 0 6px ${tint(color, 0.53)})` }}
        />
      )}
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="fill-ink font-display" fontSize={size * 0.24} fontWeight={600}>
        {value}
      </text>
    </svg>
  );
}
