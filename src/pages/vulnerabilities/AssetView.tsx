import { useMemo } from 'react';
import { cn, SEVERITY_HEX } from '@/lib/format';
import { SEVERITY_ORDER, type Ranked } from '@/lib/priority';
import type { Remediation } from '@/lib/types';
import { EmptyState, SkeletonRows } from '@/ui';
import { findingStatus, StatusPill } from './status';
import { exposureLabel } from './shared';

/** The "By asset" view: open findings grouped by the asset they were found on, worst asset first. */
export function AssetView({ ranked, plans, loading, onSelect }: { ranked: Ranked[]; plans: Map<string, Remediation>; loading: boolean; onSelect: (id: string) => void }): JSX.Element {
  const groups = useMemo(() => {
    const by = new Map<string, Ranked[]>();
    ranked.forEach((r) => by.set(r.finding.target ?? '—', [...(by.get(r.finding.target ?? '—') ?? []), r]));
    return [...by.entries()].sort(
      (a, b) => SEVERITY_ORDER[a[1][0].finding.severity] - SEVERITY_ORDER[b[1][0].finding.severity] || b[1].length - a[1].length || a[0].localeCompare(b[0]),
    );
  }, [ranked]);

  if (loading) return <div className="card"><SkeletonRows rows={8} /></div>;
  if (!groups.length) return <div className="card"><EmptyState title="No open findings" /></div>;

  return (
    <div className="grid gap-[13px] lg:grid-cols-2 2xl:grid-cols-3">
      {groups.map(([asset, rows]) => (
        <section key={asset} className="card overflow-hidden" aria-label={`Findings on ${asset}`}>
          <header className="flex items-center justify-between border-b border-line px-[15px] py-[9px]">
            <h2 className="font-mono text-[12px] text-ink">{asset}</h2>
            <span className="flex items-center gap-[6px] text-[10px] text-ink-muted">
              {(['critical', 'high', 'medium', 'low'] as const).map((s) => {
                const n = rows.filter((r) => r.finding.severity === s).length;
                return n ? (
                  <span key={s} className="flex items-center gap-1">
                    <span className="h-[5px] w-[5px] rounded-full" style={{ background: SEVERITY_HEX[s] }} aria-hidden />
                    {n}
                  </span>
                ) : null;
              })}
            </span>
          </header>
          <ul>
            {rows.map((r) => {
              const f = r.finding;
              const cvss = f.cvss_score ?? f.ai_cvss_score;
              return (
                <li key={f.id}>
                  <button onClick={() => onSelect(f.id)} className={cn('grid h-[28px] w-full grid-cols-[minmax(0,1fr)_44px_110px_72px] items-center border-b border-line/70 px-[15px] text-left text-[11px] hover:bg-raised/40')}>
                    <span className="flex min-w-0 items-center gap-[6px]">
                      <span className="h-[6px] w-[6px] shrink-0 rounded-full" style={{ background: SEVERITY_HEX[f.severity] }} aria-hidden />
                      <span className="truncate text-ink">{f.title}</span>
                    </span>
                    <span className="font-mono text-[10.5px]" style={{ color: SEVERITY_HEX[f.severity] }}>
                      {cvss === null ? '—' : cvss.toFixed(1)}
                    </span>
                    <span className="truncate text-ink-muted">{exposureLabel(f)}</span>
                    <span className="text-right">
                      <StatusPill status={findingStatus(f, plans)} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
