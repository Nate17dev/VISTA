import type { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import { cn, lastDay, SCANNER_LABEL, SEVERITY_LABEL } from '@/lib/format';
import type { Tier } from '@/lib/priority';
import { SeverityMark } from './SeverityMark';
import type { CvssSource, Finding, JobStatus, RemediationOutcome, ScannerName, ScanStatus, Severity, VerifyStatus } from '@/lib/types';

export type Tone = 'neutral' | 'accent' | 'ok' | 'warn' | 'bad' | 'ai';

const TONES: Record<Tone, string> = {
  neutral: 'border-line-strong bg-raised text-ink-muted',
  accent: 'border-accent/30 bg-accent/10 text-accent-soft',
  ok: 'border-ok/30 bg-ok/10 text-ok',
  warn: 'border-warn/30 bg-warn/10 text-warn',
  bad: 'border-bad/30 bg-bad/10 text-bad',
  ai: 'border-ai/30 bg-ai/10 text-ai-soft',
};

export function Badge({ tone = 'neutral', children, className, title }: { tone?: Tone; children: ReactNode; className?: string; title?: string }): JSX.Element {
  return (
    <span
      title={title}
      className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-2xs font-medium', TONES[tone] ?? TONES.neutral, className)}
    >
      {children}
    </span>
  );
}

const SEVERITY_CLASS: Record<Severity, string> = {
  critical: 'border-sev-critical/35 bg-sev-critical/10 text-sev-critical',
  high: 'border-sev-high/35 bg-sev-high/10 text-sev-high',
  medium: 'border-sev-medium/35 bg-sev-medium/10 text-sev-medium',
  low: 'border-sev-low/35 bg-sev-low/10 text-sev-low',
  info: 'border-sev-info/35 bg-sev-info/10 text-sev-info',
  unclassified: 'border-sev-unclassified/35 bg-sev-unclassified/10 text-sev-unclassified',
};

export const SEVERITY_DOT: Record<Severity, string> = {
  critical: 'bg-sev-critical',
  high: 'bg-sev-high',
  medium: 'bg-sev-medium',
  low: 'bg-sev-low',
  info: 'bg-sev-info',
  unclassified: 'bg-sev-unclassified',
};

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }): JSX.Element {
  const s = severity in SEVERITY_CLASS ? severity : 'unclassified';
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-2xs font-semibold', SEVERITY_CLASS[s], className)}
      title={s === 'unclassified' ? 'The scanner reported no severity for this finding' : undefined}
    >
      <SeverityMark severity={s} size={9} />
      {SEVERITY_LABEL[s]}
    </span>
  );
}

export const SeverityDot = ({ severity }: { severity: Severity }): JSX.Element => <SeverityMark severity={severity} size={10} />;

export function CvssChip({ score, source, aiScore }: { score: number | null; source: CvssSource | null; aiScore?: number | null }): JSX.Element {
  // The scanner's score wins; an AI proposal is shown only when there is none, and marked.
  const value = score ?? aiScore ?? null;
  const fromAi = score === null ? aiScore != null : source === 'ai';
  if (value === null)
    return (
      <span className="font-mono text-[13px] text-ink-faint" title="Unscored: no CVSS was reported">
        —<span className="sr-only">Unscored</span>
      </span>
    );
  const tone = value >= 9 ? 'text-sev-critical' : value >= 7 ? 'text-sev-high' : value >= 4 ? 'text-sev-medium' : 'text-sev-low';
  return (
    <span className="inline-flex items-center gap-1" title={fromAi ? 'CVSS proposed by AI analysis' : 'CVSS reported by the scanner'}>
      <span className={cn('font-mono text-[13px] font-semibold tabular', tone)}>{value.toFixed(1)}</span>
      {fromAi && <Sparkles className="h-3 w-3 text-ai" aria-label="AI-proposed" />}
    </span>
  );
}

const TIER_CLASS: Record<Tier, string> = {
  P1: 'bg-sev-critical text-canvas',
  P2: 'bg-sev-high text-canvas',
  P3: 'bg-sev-medium/90 text-canvas',
  P4: 'bg-elevated text-ink-muted',
};

export const TierBadge = ({ tier }: { tier: Tier }): JSX.Element => (
  <span
    className={cn('inline-flex h-5 min-w-[28px] items-center justify-center rounded-[4px] px-1.5 font-mono text-2xs font-bold', TIER_CLASS[tier])}
    title={`Remediation priority ${tier}`}
  >
    {tier}
  </span>
);

const SCAN_STATUS: Record<ScanStatus, { tone: Tone; label: string }> = {
  pending: { tone: 'neutral', label: 'Queued' },
  running: { tone: 'accent', label: 'Running' },
  completed: { tone: 'ok', label: 'Completed' },
  partial: { tone: 'warn', label: 'Partial' },
  failed: { tone: 'bad', label: 'Failed' },
  cancelled: { tone: 'warn', label: 'Cancelled' },
};

export function ScanStatusBadge({ status }: { status: ScanStatus }): JSX.Element {
  const { tone, label } = SCAN_STATUS[status] ?? { tone: 'neutral' as Tone, label: status };
  return (
    <Badge tone={tone} title={status === 'partial' ? 'Some scanners completed; others failed or were cancelled' : undefined}>
      {status === 'running' && <span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-accent" aria-hidden />}
      {label}
    </Badge>
  );
}

const JOB_STATUS: Record<JobStatus, { tone: Tone; label: string }> = {
  queued: { tone: 'neutral', label: 'Queued' },
  initializing: { tone: 'accent', label: 'Starting' },
  running: { tone: 'accent', label: 'Running' },
  completed: { tone: 'ok', label: 'Completed' },
  failed: { tone: 'bad', label: 'Failed' },
  cancelled: { tone: 'warn', label: 'Cancelled' },
  timed_out: { tone: 'bad', label: 'Timed out' },
};

export function JobStatusBadge({ status }: { status: JobStatus }): JSX.Element {
  const { tone, label } = JOB_STATUS[status] ?? { tone: 'neutral' as Tone, label: status };
  return (
    <Badge tone={tone}>
      {(status === 'running' || status === 'initializing') && <span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-accent" aria-hidden />}
      {label}
    </Badge>
  );
}

export const ScannerBadge = ({ scanner }: { scanner: string }): JSX.Element => (
  <span className="inline-flex items-center rounded-[4px] border border-line-strong bg-canvas/60 px-1.5 py-px font-mono text-[10.5px] text-ink-muted">
    {SCANNER_LABEL[scanner as ScannerName] ?? scanner}
  </span>
);

const VERIFY: Record<VerifyStatus, { tone: Tone; label: string }> = {
  UNVERIFIED: { tone: 'neutral', label: 'Open' },
  VERIFYING: { tone: 'accent', label: 'Verifying' },
  STILL_DETECTED: { tone: 'bad', label: 'Still detected' },
  FIXED: { tone: 'ok', label: 'Verified fixed' },
  VERIFY_FAILED: { tone: 'warn', label: 'Verify failed' },
};

export const VerifyBadge = ({ status }: { status: VerifyStatus }): JSX.Element => (
  <Badge tone={VERIFY[status]?.tone ?? 'neutral'}>{VERIFY[status]?.label ?? status}</Badge>
);

/** A finding's state: the decision someone made about it, else its last re-test. */
export function FindingBadge({ finding: f }: { finding: Finding }): JSX.Element {
  if (!f.decision || f.verify_status === 'FIXED') return <VerifyBadge status={f.verify_status} />;
  const until = lastDay(f.decision);
  return (
    <Badge tone="neutral" title={until ? `Accepted risk until ${until}` : 'Marked as a false alarm'}>
      {until ? 'Accepted risk' : 'False alarm'}
    </Badge>
  );
}

const OUTCOME: Record<RemediationOutcome, { tone: Tone; label: string }> = {
  proposed: { tone: 'ai', label: 'AI recommendation' },
  approved: { tone: 'accent', label: 'Approved action' },
  applied: { tone: 'accent', label: 'Executed · awaiting re-test' },
  verifying: { tone: 'accent', label: 'Verifying' },
  verified: { tone: 'ok', label: 'Verified fixed' },
  still_detected: { tone: 'bad', label: 'Still detected' },
  verify_failed: { tone: 'warn', label: 'Verification failed' },
  rejected: { tone: 'neutral', label: 'Rejected' },
};

export const OutcomeBadge = ({ outcome }: { outcome: RemediationOutcome }): JSX.Element => (
  <Badge tone={OUTCOME[outcome]?.tone ?? 'neutral'}>{OUTCOME[outcome]?.label ?? outcome}</Badge>
);

export function AiBadge({ label = 'AI generated' }: { label?: string }): JSX.Element {
  return (
    <Badge tone="ai">
      <Sparkles className="h-3 w-3" aria-hidden />
      {label}
    </Badge>
  );
}
