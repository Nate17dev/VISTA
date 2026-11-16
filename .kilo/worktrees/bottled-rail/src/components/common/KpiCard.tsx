import type { CSSProperties, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { useCountUp } from '@/hooks/useCountUp';
import { Sparkline } from '@/components/charts';

export function KpiCard({
  label,
  value,
  delta,
  hint,
  accent,
  icon,
  to,
  spark,
  sparkColor,
  suffix,
  className,
}: {
  label: string;
  value: number;
  delta?: number;
  hint?: ReactNode;
  accent?: string;
  icon?: ReactNode;
  to?: string;
  spark?: number[];
  sparkColor?: string;
  suffix?: string;
  className?: string;
}): JSX.Element {
  const animated = useCountUp(value, 850);
  const body = (
    <>
      <div className="vista-metric-sweep" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-x-3 top-0 h-[2px] rounded-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${accent ?? 'rgba(34,211,238,0.5)'}, transparent)`,
          boxShadow: `0 0 12px ${accent ?? '#22d3ee'}`,
        }}
      />
      <div className="flex items-start justify-between gap-3">
        <span className="eyebrow">{label}</span>
        {icon ? (
          <span className="shrink-0 opacity-70" style={{ color: accent }}>
            {icon}
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span
            className="mono text-[32px] font-semibold leading-none tracking-[-0.03em]"
            style={{ color: accent ?? undefined, textShadow: accent ? `0 0 22px ${accent}55` : undefined }}
          >
            {Math.round(animated)}
          </span>
          {suffix ? <span className="mono text-xs text-ink-faint">{suffix}</span> : null}
        </div>
        {spark?.length ? <Sparkline values={spark} color={sparkColor ?? accent ?? '#22d3ee'} width={76} height={28} /> : null}
      </div>
      <div className="mt-2 flex items-center gap-2 text-[11px]">
        {typeof delta === 'number' && delta !== 0 ? (
          <span className={cn('mono', delta > 0 ? 'text-sev-critical' : 'text-state-ok')}>
            {delta > 0 ? '▲' : '▼'} {Math.abs(delta)}
          </span>
        ) : typeof delta === 'number' ? (
          <span className="mono text-ink-dim">— 0</span>
        ) : null}
        {hint ? <span className="truncate text-ink-faint">{hint}</span> : null}
      </div>
    </>
  );

  const shell = cn('panel vista-metric relative overflow-hidden px-4 py-3.5', to && 'vista-metric--link', className);
  const style = accent ? ({ '--metric-accent': accent } as CSSProperties) : undefined;

  if (to) {
    return (
      <Link to={to} data-cursor="target" className={shell} style={style}>
        {body}
      </Link>
    );
  }
  return (
    <div data-cursor="target" className={shell} style={style}>
      {body}
    </div>
  );
}
