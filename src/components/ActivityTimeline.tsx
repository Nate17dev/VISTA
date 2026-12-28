import { Link } from 'react-router-dom';
import { BrainCircuit, CheckCircle2, Cpu, Flag, FileSearch, FileText, Grid3x3, Radar, Settings2, ShieldCheck, Target, Wand2, XCircle, type LucideIcon } from 'lucide-react';
import { cn, formatClock, timeAgo } from '@/lib/format';
import type { ActivityEvent, EventKind } from '@/lib/types';

const KIND_ICON: Record<EventKind, LucideIcon> = {
  asset: Target,
  scan: Radar,
  verification: ShieldCheck,
  ai: BrainCircuit,
  remediation: Wand2,
  settings: Settings2,
  report: FileText,
  pdf: FileSearch,
  ops: Cpu,
  recon: Grid3x3,
  finding: Flag,
};

/** Where an event's record lives in the console, if it has one. */
export function eventLink(e: ActivityEvent): string | null {
  if (!e.ref_id) return null;
  if (e.ref_type === 'scan') return `/scans/${e.ref_id}`;
  if (e.ref_type === 'finding') return `/vulnerabilities/${e.ref_id}`;
  if (e.ref_type === 'remediation') return '/remediation';
  if (e.ref_type === 'asset') return '/assets';
  if (e.ref_type === 'pdf') return `/pdf-scanner/${e.ref_id}`;
  if (e.ref_type === 'tool' || e.ref_type === 'repair' || e.ref_type === 'intel') return '/tools';
  if (e.ref_type === 'recon_range' || e.ref_type === 'recon_sweep') return '/recon';
  return null;
}

function tone(e: ActivityEvent): string {
  if (e.level === 'error') return 'border-bad/40 bg-bad/10 text-bad';
  if (e.level === 'warning') return 'border-warn/40 bg-warn/10 text-warn';
  if (e.kind === 'ai' || e.action === 'proposed') return 'border-ai/40 bg-ai/10 text-ai-soft';
  if (e.action === 'fixed' || e.action === 'completed' || e.action === 'approved') return 'border-ok/35 bg-ok/10 text-ok';
  return 'border-line-strong bg-raised text-ink-muted';
}

/**
 * The audit trail as a timeline: clock time, what happened, who did it.
 * Every row is a real event from the backend's audit log.
 */
export function ActivityTimeline({ events, dense, showDate }: { events: ActivityEvent[]; dense?: boolean; showDate?: boolean }): JSX.Element {
  return (
    <ol className="relative">
      <span className="absolute bottom-3 left-[83px] top-3 w-px bg-line-strong" aria-hidden />
      {events.map((e) => {
        const Icon = e.action === 'fixed' ? CheckCircle2 : e.level === 'error' ? XCircle : KIND_ICON[e.kind] ?? Radar;
        const to = eventLink(e);
        const body = (
          <>
            <span className="min-w-0 flex-1">
              <span className={cn('block text-ink', dense ? 'line-clamp-2 text-xs' : 'text-[13px]')}>{e.message}</span>
              <span className="mt-0.5 block text-2xs text-ink-faint">
                {e.kind} · {e.action.replace(/_/g, ' ')}
                {e.actor ? ` · ${e.actor}` : ' · system'}
                {showDate ? ` · ${timeAgo(e.ts)}` : ''}
              </span>
            </span>
          </>
        );
        return (
          <li key={e.id} className={cn('relative flex items-start gap-3', dense ? 'py-1.5' : 'py-2')}>
            <time className="w-[64px] shrink-0 pt-1 text-right font-mono text-[11px] text-ink-faint tabular" dateTime={e.ts ?? undefined} title={e.ts ?? undefined}>
              {formatClock(e.ts)}
            </time>
            <span className={cn('relative z-10 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md border', tone(e))}>
              <Icon className="h-3 w-3" aria-hidden />
            </span>
            {to ? (
              <Link to={to} className="flex min-w-0 flex-1 rounded-md transition-colors hover:text-accent-soft focus-visible:ring-offset-0">
                {body}
              </Link>
            ) : (
              <span className="flex min-w-0 flex-1">{body}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
