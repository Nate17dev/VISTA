import { cn } from '@/lib/format';
import type { Finding, Remediation } from '@/lib/types';

export type FindingStatus = 'open' | 'planned' | 'verifying' | 'verify failed' | 'still detected' | 'fixed';

/** A finding's workflow state: its verification state, else whether a remediation plan exists. */
export function findingStatus(f: Finding, plans: Map<string, Remediation>): FindingStatus {
  if (f.verify_status === 'FIXED') return 'fixed';
  if (f.verify_status === 'VERIFY_FAILED') return 'verify failed';
  if (f.verify_status === 'STILL_DETECTED') return 'still detected';
  if (f.verify_status === 'VERIFYING') return 'verifying';
  const plan = plans.get(f.id);
  return plan && plan.status !== 'rejected' ? 'planned' : 'open';
}

const STATUS_PILL: Record<FindingStatus, string> = {
  open: 'border-line-strong text-ink-muted',
  planned: 'border-line-strong text-ink-muted',
  verifying: 'border-accent/40 text-accent',
  'verify failed': 'border-sev-critical/30 bg-sev-critical/[0.14] text-sev-critical',
  'still detected': 'border-sev-critical/30 bg-sev-critical/[0.14] text-sev-critical',
  fixed: 'border-ok/40 text-ok',
};

export function StatusPill({ status }: { status: FindingStatus }): JSX.Element {
  return <span className={cn('inline-flex h-[15px] items-center rounded-[3px] border px-[5px] text-[9px]', STATUS_PILL[status])}>{status}</span>;
}

