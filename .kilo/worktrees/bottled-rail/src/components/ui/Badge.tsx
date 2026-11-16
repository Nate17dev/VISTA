import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';
import type { Severity } from '@/types';
import { SEVERITY_CLASS, SEVERITY_HEX, SEVERITY_LABEL, severityFromCvss } from '@/utils/severity';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: 'neutral' | 'accent' | 'ok' | 'warn' | 'bad' | 'muted';
  size?: 'xs' | 'sm';
  dot?: boolean;
}

const TONES = {
  neutral: 'border-hairline/70 bg-white/[0.04] text-ink-muted',
  accent: 'border-accent/30 bg-accent/10 text-accent',
  ok: 'border-state-ok/30 bg-state-ok/10 text-state-ok',
  warn: 'border-sev-medium/30 bg-sev-medium/10 text-sev-medium',
  bad: 'border-sev-critical/30 bg-sev-critical/10 text-sev-critical',
  muted: 'border-hairline/40 bg-transparent text-ink-faint',
};

export function Badge({ children, tone = 'neutral', size = 'sm', dot, className, ...rest }: BadgeProps): JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded border font-medium',
        size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]',
        TONES[tone],
        className,
      )}
      {...rest}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

/** Filled bars per severity: severity reads by shape, not by colour alone. */
const SEVERITY_BARS: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };

/** Four rising bars, filled up to the severity's rank. Decorative: the label carries the meaning. */
export function SeverityMeter({ severity, className }: { severity: Severity; className?: string }): JSX.Element {
  const filled = SEVERITY_BARS[severity];
  return (
    <span aria-hidden="true" className={cn('inline-flex h-2.5 items-end gap-[2px]', className)}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={cn('w-[3px] rounded-[1px]', i < filled ? 'bg-current' : 'bg-current opacity-20')}
          style={{ height: `${40 + i * 20}%` }}
        />
      ))}
    </span>
  );
}

export function SeverityBadge({
  severity,
  size = 'sm',
  showDot = true,
  className,
}: {
  severity: Severity;
  size?: 'xs' | 'sm';
  /** Shows the severity meter before the label. */
  showDot?: boolean;
  className?: string;
}): JSX.Element {
  return (
    <span
      className={cn(
        'vista-sev inline-flex items-center gap-1.5 whitespace-nowrap rounded-[5px] border font-semibold uppercase tracking-[0.08em]',
        size === 'xs' ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-[3px] text-[10.5px]',
        SEVERITY_CLASS[severity],
        severity === 'critical' && 'vista-sev--critical',
        className,
      )}
    >
      {showDot ? <SeverityMeter severity={severity} /> : null}
      {SEVERITY_LABEL[severity]}
    </span>
  );
}

/**
 * CVSS as a number plus a 0-10 track, coloured by the band the score falls
 * in. The number stays the primary reading; the track makes a column of
 * scores scannable at a glance.
 */
export function CvssMeter({
  score,
  severity: given,
  className,
}: {
  score: number;
  /** The finding's own severity, when it has been adjusted away from its CVSS band. */
  severity?: Severity;
  className?: string;
}): JSX.Element {
  const severity = given ?? severityFromCvss(score);
  const pct = Math.max(0, Math.min(100, score * 10));
  return (
    <span className={cn('inline-flex items-center gap-2', className)} title={`CVSS ${score.toFixed(1)} of 10`}>
      <span className={cn('mono w-7 text-right text-[13px] font-semibold', SEVERITY_CLASS[severity].split(' ')[0])}>
        {score.toFixed(1)}
      </span>
      <span aria-hidden="true" className="relative h-1 w-12 overflow-hidden rounded-full bg-white/[0.06]">
        <span
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, ${SEVERITY_HEX[severity]}66, ${SEVERITY_HEX[severity]})`,
            boxShadow: `0 0 8px ${SEVERITY_HEX[severity]}80`,
          }}
        />
      </span>
    </span>
  );
}

export function StatusPill({ label, className, pulse }: { label: string; className?: string; pulse?: boolean }): JSX.Element {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded border px-2 py-0.5 text-[11px] font-medium',
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        {pulse ? (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-60 motion-optional" />
        ) : null}
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
      </span>
      {label}
    </span>
  );
}

/** Marks any surface whose numbers come from the bundled demo dataset. */
export function DemoBadge({ className, label = 'Demo data' }: { className?: string; label?: string }): JSX.Element {
  return (
    <span
      title="Illustrative sample data. No target was scanned and no value here reflects a real system."
      className={cn(
        'inline-flex items-center gap-1 rounded border border-hairline/60 bg-white/[0.03] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-ink-faint',
        className,
      )}
    >
      <span className="h-1 w-1 rounded-full bg-ink-dim" />
      {label}
    </span>
  );
}
