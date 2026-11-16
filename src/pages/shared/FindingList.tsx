import { useMemo, useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { cn, SEVERITIES, SEVERITY_LABEL } from '@/lib/format';
import { rank, type Ranked } from '@/lib/priority';
import type { Finding, Severity } from '@/lib/types';
import { CvssChip, EmptyState, ErrorState, SeverityDot, SkeletonRows, TierBadge } from '@/ui';

/**
 * The finding picker shared by the analysis and remediation workspaces:
 * ranked by remediation priority, searchable, filterable by severity.
 */
export function FindingList({
  findings,
  loading,
  error,
  onRetry,
  selectedId,
  onSelect,
  marker,
  includeFixed = false,
}: {
  findings: Finding[] | undefined;
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Optional per-row marker (e.g. "analysed", plan status). */
  marker?: (f: Finding) => ReactNode;
  includeFixed?: boolean;
}): JSX.Element {
  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState<Severity | 'all'>('all');

  const rows = useMemo<Ranked[]>(() => {
    const q = query.trim().toLowerCase();
    return rank((findings ?? []).filter((f) => includeFixed || f.verify_status !== 'FIXED')).filter(
      ({ finding: f }) =>
        (severity === 'all' || f.severity === severity) &&
        (!q || [f.title, f.target, f.port?.toString(), ...f.sources].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [findings, query, severity, includeFixed]);

  return (
    <div className="card flex min-h-0 flex-col overflow-hidden">
      <div className="space-y-2.5 border-b border-line p-3">
        <label className="flex h-8 items-center gap-2 rounded-lg border border-line-strong bg-canvas/60 px-2.5 focus-within:border-accent/50">
          <Search className="h-3.5 w-3.5 text-ink-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter findings"
            className="min-w-0 flex-1 bg-transparent text-xs text-ink outline-none placeholder:text-ink-faint"
            aria-label="Filter findings"
          />
        </label>
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Severity">
          {(['all', ...SEVERITIES.filter((s) => s !== 'unclassified' || findings?.some((f) => f.severity === s))] as const).map((s) => (
            <button
              key={s}
              role="radio"
              aria-checked={severity === s}
              onClick={() => setSeverity(s)}
              className={cn(
                'flex h-6 items-center gap-1.5 rounded-md px-2 text-2xs font-medium transition-colors',
                severity === s ? 'bg-elevated text-ink' : 'text-ink-faint hover:text-ink-muted',
              )}
            >
              {s !== 'all' && <SeverityDot severity={s} />}
              {s === 'all' ? 'All' : SEVERITY_LABEL[s]}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {loading ? (
          <SkeletonRows rows={7} className="p-3" />
        ) : error ? (
          <ErrorState error={error} onRetry={onRetry} />
        ) : rows.length === 0 ? (
          <EmptyState title={findings?.length ? 'No matches' : 'No findings yet'} body={findings?.length ? 'Try a different filter.' : 'Findings appear here after a scan completes.'} />
        ) : (
          <ul className="p-1.5">
            {rows.map(({ finding: f, priority }) => (
              <li key={f.id}>
                <button
                  onClick={() => onSelect(f.id)}
                  aria-current={selectedId === f.id || undefined}
                  className={cn(
                    'relative flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors',
                    selectedId === f.id ? 'bg-accent/[0.08] shadow-inset-accent' : 'hover:bg-raised/60',
                  )}
                >
                  <TierBadge tier={priority.tier} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-xs font-medium text-ink">{f.title}</span>
                    <span className="mt-0.5 flex items-center gap-1.5 truncate text-2xs text-ink-faint">
                      <SeverityDot severity={f.severity} />
                      {f.target}
                      {f.port ? `:${f.port}` : ''}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <CvssChip score={f.cvss_score} source={f.cvss_source} aiScore={f.ai_cvss_score} />
                    {marker?.(f)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!loading && findings && (
        <div className="border-t border-line px-3 py-2 text-2xs text-ink-faint">
          {rows.length} of {findings.filter((f) => includeFixed || f.verify_status !== 'FIXED').length} open findings
        </div>
      )}
    </div>
  );
}
