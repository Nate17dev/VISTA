import { Check, CircleDashed, CircleHelp, Clock3, Minus, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn, SCANNER_LABEL, timeAgo } from '@/lib/format';
import { COVERAGE_STATE, type Fix } from '@/lib/coverage';
import type { CoverageArea, CoverageState } from '@/lib/types';
import { Badge } from '@/ui';

const ICON: Record<CoverageState, typeof Check> = {
  checked: Check,
  partial: TriangleAlert,
  outdated: Clock3,
  not_checked: CircleDashed,
  unknown: CircleHelp,
  not_applicable: Minus,
};

export function CoverageBadge({ state }: { state: CoverageState }): JSX.Element {
  const Icon = ICON[state];
  return (
    <Badge tone={COVERAGE_STATE[state].tone}>
      <Icon className="h-3 w-3" aria-hidden />
      {COVERAGE_STATE[state].label}
    </Badge>
  );
}

/** Each area with what is missing and, where there is one, the next step. */
export function CoverageList({ areas, selected, fix, empty }: { areas: CoverageArea[]; selected?: string | null; fix?: (a: CoverageArea) => Fix | null; empty?: ReactNode }): JSX.Element {
  if (!areas.length) return <>{empty}</>;
  return (
    <ul className="divide-y divide-line">
      {areas.map((a) => {
        const step = fix?.(a);
        return (
          <li key={a.id} className={cn('px-5 py-3.5', selected === a.id && 'bg-accent/[0.06]')}>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[13px] font-medium text-ink">{a.label}</h3>
              <CoverageBadge state={a.state} />
              {a.checked_at && <span className="text-2xs text-ink-faint">{timeAgo(a.checked_at)}</span>}
            </div>
            {a.gaps.map((g) => (
              <p key={g.text} className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {g.text}
                {g.detail && <span className="mt-0.5 block break-words text-ink-faint">{g.detail}</span>}
              </p>
            ))}
            {a.notes.map((n) => (
              <p key={n} className="mt-1 text-xs leading-relaxed text-ink-faint">
                {n}
              </p>
            ))}
            {(step || a.scan_id || a.scanner) && (
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                {step && (
                  <Link to={step.to} className="font-medium text-accent hover:underline">
                    {step.label}
                  </Link>
                )}
                {fix && a.scan_id && (
                  <Link to={`/scans/${a.scan_id}`} className="text-ink-muted hover:text-ink hover:underline">
                    View scan
                  </Link>
                )}
                {a.scanner && <span className="text-ink-faint">{SCANNER_LABEL[a.scanner]}</span>}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
