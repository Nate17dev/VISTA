import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { shortTime, timeAgo } from '@/utils/format';
import type { AiActivityEntry, InsightTone } from '@/services/insights.service';

const DOT: Record<InsightTone, string> = {
  critical: 'bg-sev-critical',
  warning: 'bg-sev-high',
  positive: 'bg-state-ok',
  neutral: 'bg-accent',
};

/**
 * What the analysis engine has been doing, newest first.
 *
 * Drawn from real records — correlation drafts, completed scans, generated
 * remediations, recorded verifications — rather than a written-in list of
 * plausible-sounding events.
 */
export function AiActivityTimeline({ entries, className }: { entries: AiActivityEntry[]; className?: string }): JSX.Element {
  return (
    <ol className={cn('relative space-y-0', className)}>
      {/* The spine */}
      <span
        aria-hidden="true"
        className="absolute bottom-3 left-[7px] top-3 w-px bg-gradient-to-b from-accent/25 via-hairline/50 to-transparent"
      />

      {entries.map((entry, i) => {
        const body = (
          <>
            <span
              aria-hidden="true"
              className={cn('absolute left-0 top-[13px] h-[7px] w-[7px] rounded-full ring-4 ring-surface-1/80', DOT[entry.tone])}
            />
            <span className="flex items-baseline justify-between gap-3">
              <span className="truncate text-[12.5px] text-ink">{entry.label}</span>
              <span className="mono shrink-0 text-[10px] text-ink-dim" title={timeAgo(entry.ts)}>
                {shortTime(entry.ts).slice(0, 5)}
              </span>
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-ink-faint">{entry.detail}</span>
          </>
        );

        return (
          <li key={entry.id} className="vista-timeline-row relative pl-6" style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}>
            {entry.to ? (
              <Link
                to={entry.to}
                data-cursor="action"
                className="block rounded-md px-2 py-2 transition-colors hover:bg-white/[0.035]"
              >
                {body}
              </Link>
            ) : (
              <span className="block px-2 py-2">{body}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
