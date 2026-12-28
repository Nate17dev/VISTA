import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { useCoverage, useScanners, useSiteLogins } from '@/app/data';
import { COULD_HIDE, COVERAGE_STATE, coverageLine, fixAll, fixFor, isBlindSpot, readyAreas, ROOM_LIGHT, roomStatus, type Fix, type RoomStatus } from '@/lib/coverage';
import { cn, plural } from '@/lib/format';
import type { AssetCoverage, CoverageArea } from '@/lib/types';
import { Button, Card, CardHeader, EmptyState, ErrorState, HeaderChip, PageHeader, Select, SkeletonRows } from '@/ui';
import { Building, newCamera, type Room } from './coverage/Building';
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
        <div className="space-y-5">
          <AssetRooms
            key={current.asset.id}
            row={current}
            area={picked?.area ?? null}
            onArea={(area) => setPicked({ asset: current.asset.id, area })}
            fix={(a) => fixFor(current.asset, a, registry, logins)}
            all={fixAll(current.asset, current.areas, registry)}
            picker={
              rows.length > 1 && (
                <Select aria-label="Asset" value={current.asset.id} onChange={(e) => setPicked({ asset: e.target.value, area: null })}>
                  {rows.map((r) => (
                    <option key={r.asset.id} value={r.asset.id}>
                      {r.asset.name}
                    </option>
                  ))}
                </Select>
              )
            }
          />
          {rows.length > 1 && hosts.length > 0 && <CoverageGrid title="Hosts" rows={hosts} current={current} area={picked?.area ?? null} onPick={(asset, area) => setPicked({ asset, area })} />}
          {rows.length > 1 && projects.length > 0 && <CoverageGrid title="Project folders" rows={projects} current={current} area={picked?.area ?? null} onPick={(asset, area) => setPicked({ asset, area })} />}
          <p className="text-xs leading-relaxed text-ink-faint">
            Each result comes from what scans recorded, never an estimate. A scan counts for {coverage.data?.max_age_days} days.
          </p>
        </div>
      )}
    </>
  );
}

const DOT: Record<RoomStatus, string> = { lit: 'border-[#a3d94a]', ready: 'border-accent', setup: 'border-warn', unknown: 'border-ink-faint', none: 'border-line-strong' };

const KEY: { status: RoomStatus | 'dim'; text: string; mark: string }[] = [
  { status: 'lit', text: 'Light on: checked', mark: 'border-[#a3d94a] bg-[#bef264]' },
  { status: 'dim', text: 'Dim: partly checked or out of date', mark: 'border-[#a3d94a] bg-[#bef264]/40' },
  { status: 'ready', text: 'Dark: ready to scan', mark: 'border-accent' },
  { status: 'setup', text: 'Dark: needs setup', mark: 'border-warn' },
  { status: 'unknown', text: 'Fog: VISTA can\u2019t tell', mark: 'border-dashed border-ink-faint' },
  { status: 'none', text: 'No lamp: not needed here', mark: 'border-line-strong' },
];

const LINK_TONE: Record<RoomStatus, string> = {
  lit: 'border-line-strong text-ink',
  ready: 'border-accent/50 text-accent hover:bg-accent/10',
  setup: 'border-warn/50 text-warn hover:bg-warn/10',
  unknown: 'border-line-strong text-ink hover:bg-ink/[0.06]',
  none: 'border-line-strong text-ink-muted',
};

/** One asset as a building: every check is a room, and a room stays dark until a scan has looked inside. */
function AssetRooms({ row, area, onArea, fix, all, picker }: { row: AssetCoverage; area: string | null; onArea: (id: string) => void; fix: (a: CoverageArea) => Fix | null; all: Fix | null; picker: ReactNode }): JSX.Element {
  const [camera] = useState(newCamera);
  const { areas, counts, asset } = row;
  const status = (a: CoverageArea): RoomStatus => roomStatus(a, fix(a));
  const statusKey = areas.map((a) => `${a.id}:${a.state}:${status(a)}`).join();
  const ready = readyAreas(areas, status);
  // The key holds everything the rooms are made of, so a refresh with the same facts redraws nothing.
  const rooms = useMemo<Room[]>(() => areas.map((a) => ({ id: a.id, status: status(a), light: ROOM_LIGHT[a.state] })), [statusKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const after = useMemo<Room[]>(() => rooms.map((r) => (ready.some((a) => a.id === r.id) ? { ...r, status: 'lit', light: 1 } : r)), [rooms]); // eslint-disable-line react-hooks/exhaustive-deps

  const chosen = areas.find((a) => a.id === area) ?? ready[0] ?? areas.find(isBlindSpot) ?? areas[0];
  const start = all ?? (ready.length === 1 ? fix(ready[0]) : null);
  const dark = areas.filter(isBlindSpot).length;
  // One line per thing to set up, even when it holds back several rooms.
  const setup = new Map<string, { fix: Fix; names: string[] }>();
  for (const a of areas) {
    const f = fix(a);
    if (!f || f.to.startsWith('/scans')) continue;
    setup.set(f.label, { fix: f, names: [...(setup.get(f.label)?.names ?? []), a.label] });
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Card className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-ink">{asset.name}</h2>
            <p className="mt-1 text-[13px] text-ink-muted">
              {dark ? `${plural(dark, 'room')} not fully lit. A scan turns the light on.` : 'Every room VISTA can check is lit.'}
            </p>
          </div>
          {picker && <div className="w-[230px] max-w-full">{picker}</div>}
        </div>
        <Building rooms={rooms} camera={camera} selected={chosen?.id} onPick={onArea} label={`${asset.name}, ${coverageLine(counts)}`} className="h-[340px] sm:h-[clamp(400px,62vh,680px)]">
          {(i, compact) => {
            const a = areas[i];
            const f = fix(a);
            const on = a.id === chosen?.id;
            const name = `${a.label}, ${COVERAGE_STATE[a.state].label}`;
            if (compact && !on) return <button onClick={() => onArea(a.id)} aria-pressed={false} aria-label={name} title={a.label} className={cn('block h-4 w-4 rounded-full border-2 bg-panel', DOT[status(a)])} />;
            return (
              <div className={cn('flex flex-col items-center gap-1.5 whitespace-nowrap rounded-xl border bg-panel/85 px-2.5 py-2 text-center', on ? 'border-accent/60' : 'border-line')}>
                <button onClick={() => onArea(a.id)} aria-pressed={on} aria-label={name} className="text-[13px] font-semibold leading-tight text-ink">
                  {a.label}
                  {f && ROOM_LIGHT[a.state] > 0 && <span className="ml-1.5 font-normal text-ink-muted">{COVERAGE_STATE[a.state].label}</span>}
                </button>
                {f ? (
                  <Link to={f.to} aria-label={`${f.label}: ${a.label}`} className={cn('rounded-full border px-3 py-1 text-xs font-semibold leading-none transition-colors', on && status(a) === 'ready' ? 'border-primary bg-primary text-on-primary' : LINK_TONE[status(a)])}>
                    {f.label}
                  </Link>
                ) : (
                  <span className="text-xs leading-none text-ink-muted" aria-hidden>
                    {COVERAGE_STATE[a.state].label}
                  </span>
                )}
              </div>
            );
          }}
        </Building>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 border-t border-line px-5 py-4 text-xs text-ink-muted">
          {KEY.filter((k) => k.status === 'lit' || rooms.some((r) => (r.light > 0 && r.light < 1 ? 'dim' : r.status) === k.status)).map((k) => (
            <li key={k.status} className="flex items-center gap-2">
              <span className={cn('h-2.5 w-4 rounded-[3px] border-[1.5px]', k.mark)} aria-hidden />
              {k.text}
            </li>
          ))}
        </ul>
      </Card>

      <div className="space-y-5">
        {start && (
          <Card>
            <CardHeader title="After this scan" />
            <div className="px-5 pb-5">
              <Building rooms={after} camera={camera} label={`Preview: ${ready.map((a) => a.label).join(', ')} lit`} className="h-[190px]" />
              <div className="mb-4 mt-2 flex items-center gap-3">
                <span className="text-4xl font-semibold tabular text-ink">{counts.checked}</span>
                <ArrowRight className="h-5 w-5 text-ink-faint" aria-label="to" />
                <span className="text-4xl font-semibold tabular text-accent">{counts.checked + ready.length}</span>
                <span className="text-xs leading-relaxed text-ink-muted">
                  of {counts.total} areas checked,
                  <br />
                  if {ready.length === 1 ? 'it finishes' : 'every scanner finishes'}
                </span>
              </div>
              <Link to={start.to}>
                <Button variant="primary" className="w-full" icon={<Lightbulb className="h-4 w-4" />}>
                  {start.label}
                </Button>
              </Link>
            </div>
          </Card>
        )}
        {chosen && (
          <Card aria-label="Selected room">
            <CoverageList areas={[chosen]} fix={fix} />
            {isBlindSpot(chosen) || chosen.state === 'unknown' ? (
              COULD_HIDE[chosen.id] && (
                <p className="border-t border-line px-5 py-3.5 text-xs leading-relaxed text-ink-muted">
                  <span className="block text-ink-faint">Could be hiding</span>
                  {COULD_HIDE[chosen.id]}
                </p>
              )
            ) : null}
          </Card>
        )}
        {setup.size > 0 && (
          <Card>
            <CardHeader title="Set up first" />
            <ul className="divide-y divide-line">
              {[...setup.values()].map(({ fix: f, names }) => (
                <li key={f.label} className="flex items-center justify-between gap-4 px-5 py-3 text-xs">
                  <span className="text-ink-muted">{names.length > 2 ? `${names.length} rooms` : names.join(', ')}</span>
                  <Link to={f.to} className="shrink-0 font-medium text-accent hover:underline">
                    {f.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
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
