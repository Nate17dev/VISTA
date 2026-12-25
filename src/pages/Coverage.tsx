import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Radar } from 'lucide-react';
import { useCoverage, useScanners, useSiteLogins } from '@/app/data';
import { coverageLine, fixAll, fixFor, isBlindSpot } from '@/lib/coverage';
import { cn, plural } from '@/lib/format';
import type { AssetCoverage } from '@/lib/types';
import { Button, Card, CardHeader, EmptyState, ErrorState, HeaderChip, PageHeader, SkeletonRows } from '@/ui';
import { CoverageBadge, CoverageList } from './shared/CoverageList';

/** Blind spots: what has not been checked on each asset, so "no findings" is
 * never mistaken for "safe". */
export function CoveragePage(): JSX.Element {
  const coverage = useCoverage();
  const registry = useScanners().data?.scanners;
  const logins = useSiteLogins().data?.logins ?? [];
  const [picked, setPicked] = useState<{ asset: string; area: string | null } | null>(null);

  const rows = useMemo(() => coverage.data?.assets ?? [], [coverage.data]);
  const hosts = rows.filter((r) => r.asset.kind !== 'folder');
  const projects = rows.filter((r) => r.asset.kind === 'folder');
  const current = rows.find((r) => r.asset.id === picked?.asset) ?? hosts[0] ?? projects[0];
  const gaps = rows.reduce((n, r) => n + r.areas.filter(isBlindSpot).length, 0);
  const all = current ? fixAll(current.asset, current.areas, registry) : null;

  return (
    <>
      <PageHeader
        title="Blind Spots"
        description="What has not been checked yet. No findings in an unchecked area does not mean it is safe."
        aside={rows.length > 0 ? <HeaderChip>{gaps ? plural(gaps, 'blind spot') : 'No blind spots'}</HeaderChip> : undefined}
      />
      {coverage.loading ? (
        <SkeletonRows rows={6} />
      ) : coverage.error ? (
        <Card>
          <ErrorState error={coverage.error} onRetry={coverage.refresh} />
        </Card>
      ) : !current ? (
        <Card>
          <EmptyState title="No assets yet" body="Register a host or project folder in Assets, and VISTA will show what still needs checking." />
        </Card>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
          <div className="min-w-0 space-y-5">
            {hosts.length > 0 && <CoverageGrid title="Hosts" rows={hosts} current={current} area={picked?.area ?? null} onPick={(asset, area) => setPicked({ asset, area })} />}
            {projects.length > 0 && <CoverageGrid title="Project folders" rows={projects} current={current} area={picked?.area ?? null} onPick={(asset, area) => setPicked({ asset, area })} />}
            <p className="text-xs leading-relaxed text-ink-faint">
              Each result comes from what scans recorded, never an estimate. A scan counts for {coverage.data?.max_age_days} days.
            </p>
          </div>
          <Card aria-label="Selected asset">
            <CardHeader title={current.asset.name} subtitle={coverageLine(current.counts)} />
            {all && (
              <div className="border-b border-line px-5 py-3">
                <Link to={all.to}>
                  <Button variant="primary" className="w-full" icon={<Radar className="h-4 w-4" />}>
                    {all.label}
                  </Button>
                </Link>
              </div>
            )}
            <CoverageList areas={current.areas} selected={picked?.area} fix={(a) => fixFor(current.asset, a, registry, logins)} />
          </Card>
        </div>
      )}
    </>
  );
}

function CoverageGrid({ title, rows, current, area, onPick }: { title: string; rows: AssetCoverage[]; current: AssetCoverage; area: string | null; onPick: (asset: string, area: string | null) => void }): JSX.Element {
  return (
    <Card>
      <CardHeader title={title} subtitle="Most unchecked first" />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-line text-ink-faint">
              <th scope="col" className="px-5 py-2 font-medium">
                Asset
              </th>
              {rows[0].areas.map((a) => (
                <th key={a.id} scope="col" className="min-w-[84px] px-1.5 py-2 font-medium">
                  {a.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const on = r.asset.id === current.asset.id;
              return (
                <tr key={r.asset.id} className={cn(on && 'bg-raised/40')}>
                  <th scope="row" className="px-5 py-2.5 font-normal">
                    <button onClick={() => onPick(r.asset.id, null)} aria-pressed={on} className="block max-w-[140px] text-left hover:underline">
                      <span className="block truncate text-[13px] font-medium text-ink">{r.asset.name}</span>
                      <span className="block truncate text-2xs text-ink-faint">{coverageLine(r.counts)}</span>
                    </button>
                  </th>
                  {r.areas.map((a) => (
                    <td key={a.id} className="px-1.5 py-2.5">
                      <button
                        onClick={() => onPick(r.asset.id, a.id)}
                        title={a.gaps[0]?.text ?? a.notes[0]}
                        aria-label={`${r.asset.name}, ${a.label}`}
                        className={cn('rounded-full', on && area === a.id && 'outline outline-2 outline-offset-2 outline-accent')}
                      >
                        <CoverageBadge state={a.state} />
                      </button>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
