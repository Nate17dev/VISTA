import { useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Bug } from 'lucide-react';
import { DemoNote } from '@/components/DemoNote';
import { PriorityWheel, type WheelStatus } from '@/components/PriorityWheel';
import { VulnerabilityDetails } from '@/components/VulnerabilityDetails';
import { useCurrentFindings, useFindings, useRemediations } from '@/app/data';
import { cn, SEVERITY_HEX, SEVERITY_LABEL, tint } from '@/lib/format';
import { rank, type Ranked } from '@/lib/priority';
import type { Remediation, Severity } from '@/lib/types';
import { Button, Drawer, EmptyState, ErrorState, HeaderChip, PageHeader, SkeletonRows } from '@/ui';
import { AssetView } from './vulnerabilities/AssetView';
import { FindingPanel } from './vulnerabilities/FindingPanel';
import { PriorityView } from './vulnerabilities/PriorityView';
import { exportCsv, RegisterView } from './vulnerabilities/RegisterView';
import { exposureLabel } from './vulnerabilities/shared';
import { findingStatus, StatusPill, type FindingStatus } from './vulnerabilities/status';
import { TerrainView } from './vulnerabilities/TerrainView';

/* Vulnerabilities: two approved views (design/references 03 and 04) plus the
 * register table and a per-asset grouping. The view lives in ?view=. */

export type VulnView = 'wheel' | 'terrain' | 'table' | 'asset' | 'queue';

const SEV_CHIPS: Severity[] = ['critical', 'high', 'medium', 'low'];

function viewOf(params: URLSearchParams): VulnView {
  const v = params.get('view');
  if (v === 'terrain' || v === 'table' || v === 'asset' || v === 'queue') return v;
  // Older links: ?viz=terrain and ?view=priority.
  if (params.get('viz') === 'terrain') return 'terrain';
  if (v === 'priority') return 'queue';
  return 'wheel';
}

export function VulnerabilitiesPage(): JSX.Element {
  const { findingId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const current = useCurrentFindings();
  const all = useFindings();
  const remediations = useRemediations();
  const view = viewOf(params);
  const severity = SEV_CHIPS.find((s) => s === params.get('severity')) ?? null;

  const open = useMemo(() => (current.data ?? []).filter((f) => f.verify_status !== 'FIXED'), [current.data]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const f of open) c[f.severity] = (c[f.severity] ?? 0) + 1;
    return c;
  }, [open]);
  const shown = useMemo(() => (severity ? open.filter((f) => f.severity === severity) : open), [open, severity]);
  const ranked = useMemo(() => rank(shown), [shown]);
  const plans = useMemo(() => new Map((remediations.data ?? []).map((r) => [r.finding_id, r])), [remediations.data]);

  // In-page selection is ?selected=; the /vulnerabilities/:id route opens the full finding drawer
  // (deep links from other pages, and Re-test, rely on it).
  const selectedId = params.get('selected') ?? findingId ?? null;
  const selectedIndex = Math.max(0, selectedId ? ranked.findIndex((r) => r.finding.id === selectedId) : 0);
  const selected: Ranked | undefined = ranked[selectedIndex];
  const detailFinding = findingId ? (all.data ?? []).find((f) => f.id === findingId) ?? open.find((f) => f.id === findingId) : undefined;

  const setParam = (patch: Record<string, string | null>, pathname?: string): void => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    next.delete('viz');
    if (pathname) navigate({ pathname, search: next.toString() }, { replace: true });
    else setParams(next, { replace: true });
  };
  const select = (id: string): void => setParam({ selected: id }, findingId ? '/vulnerabilities' : undefined);
  const openDetails = (id: string): void => setParam({ selected: id }, `/vulnerabilities/${id}`);
  const setView = (v: VulnView): void => setParam({ view: v === 'wheel' ? null : v });

  const header = (
    <PageHeader
      title="Vulnerabilities"
      description={
        view === 'terrain'
          ? `${open.length} findings · each bubble is a finding: x = reachability, y = CVSS, size = priority · top-right is fix-first`
          : `${open.length} open findings ranked by VISTA priority · CVSS from scanner evidence · environment and exposure raise the rank`
      }
      actions={
        view === 'terrain' ? (
          <>
            <Button onClick={() => setView('table')}>Filters</Button>
            <Button disabled={!open.length} onClick={() => exportCsv(open)}>
              Export
            </Button>
          </>
        ) : (
          <>
            <Button disabled={!open.length} onClick={() => exportCsv(shown)}>
              Export
            </Button>
            <Button variant="primary" disabled={!selected} onClick={() => selected && navigate(`/remediation/${selected.finding.id}`)}>
              Plan remediation
            </Button>
          </>
        )
      }
      aside={
        view === 'terrain' ? (
          <ViewChips view={view} onChange={setView} />
        ) : (
          <>
            <HeaderChip active={!severity} onClick={() => setParam({ severity: null })}>
              All {open.length}
            </HeaderChip>
            {SEV_CHIPS.map((s) => (
              <HeaderChip key={s} active={severity === s} onClick={() => setParam({ severity: severity === s ? null : s })}>
                {SEVERITY_LABEL[s]} {counts[s] ?? 0}
              </HeaderChip>
            ))}
          </>
        )
      }
    />
  );

  let body: JSX.Element;
  if (current.error && !current.data) body = <div className="card"><ErrorState error={current.error} onRetry={current.refresh} /></div>;
  else if (view === 'table') body = <RegisterView findingId={findingId ?? null} />;
  else if (view === 'queue') body = <PriorityView findings={current.data} loading={current.loading} error={current.error} onRetry={current.refresh} />;
  else if (view === 'asset') body = <AssetView ranked={ranked} plans={plans} loading={current.loading} onSelect={(id) => (select(id), setView('wheel'))} />;
  else if (view === 'terrain')
    body = <TerrainView findings={open} ranked={ranked} plans={plans} loading={current.loading} selectedId={selected?.finding.id ?? null} onSelect={select} onDetails={openDetails} />;
  else
    body = (
      <>
        <div className="grid gap-[13px] xl:grid-cols-[minmax(0,1fr)_310px]">
          <section className="card relative flex h-[498px] flex-col overflow-hidden px-[15px] pb-[11px] pt-[11px]" aria-label="Priority wheel">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="panel-title">Priority wheel</h2>
                <p className="panel-sub mt-[3px]">Clockwise from the top = highest priority first · spoke length = CVSS</p>
              </div>
              <ViewChips view={view} onChange={setView} compact />
            </div>
            {current.loading ? (
              <SkeletonRows rows={8} />
            ) : ranked.length === 0 ? (
              <EmptyState icon={<Bug className="h-5 w-5" />} title={open.length ? 'No findings at this severity' : 'No open findings'} body={open.length ? 'Choose All to see every open finding.' : 'Findings from every scanner appear here once a scan completes.'} />
            ) : (
              <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_322px] gap-2">
                <div className="relative">
                  <div className="absolute left-[calc(50%-220px)] top-[-21px]">
                    <PriorityWheel findings={shown} selectedId={selected?.finding.id ?? null} onSelect={select} statusOf={(f) => wheelStatus(findingStatus(f, plans))} />
                  </div>
                </div>
                <div className="relative -mr-[6px] flex flex-col pt-[13px]">
                  <h3 className="panel-title text-[9px]">Top of the queue</h3>
                  <ol className="mt-[9px]">
                    {ranked.slice(0, 8).map((r, i) => (
                      <QueueRow key={r.finding.id} r={r} i={i} active={r.finding.id === selected?.finding.id} onSelect={select} />
                    ))}
                  </ol>
                  <button onClick={() => setView('queue')} className="mt-auto pb-[18px] text-left text-[9px] text-ink-faint hover:text-ink-muted" title="Show how priority is scored, factor by factor">
                    rank = CVSS + environment + sensitive port + scanner agreement →
                  </button>
                </div>
              </div>
            )}
            <div className="relative mt-auto flex items-center gap-[14px] pl-[1px] text-[10px] text-ink-muted">
              {SEV_CHIPS.map((s) => (
                <span key={s} className="flex items-center gap-[6px]">
                  <span className="h-[5px] w-[5px] rounded-full" style={{ background: SEVERITY_HEX[s] }} aria-hidden />
                  {SEVERITY_LABEL[s]}
                </span>
              ))}
              <span className="ml-[9px] truncate text-ink-faint">outer dots = exposure signal (filled) · arc = status (violet planned, red verify failed)</span>
              <DemoNote className="ml-auto" />
            </div>
          </section>
          {selected ? (
            <FindingPanel ranked={selected} index={selectedIndex} total={ranked.length} onDetails={() => selected && openDetails(selected.finding.id)} />
          ) : (
            <aside className="card p-4 text-[11px] text-ink-faint">{current.loading ? <SkeletonRows rows={6} /> : 'Select a finding to see why it ranks where it does.'}</aside>
          )}
        </div>
        <FindingsTable ranked={ranked} plans={plans} selectedId={selected?.finding.id ?? null} onSelect={select} loading={current.loading} />
      </>
    );

  return (
    <>
      {header}
      {body}
      <Drawer open={Boolean(findingId)} onClose={() => setParam({}, '/vulnerabilities')} title={detailFinding?.title ?? 'Finding'}>
        {detailFinding ? (
          <VulnerabilityDetails finding={detailFinding} history={all.data} />
        ) : all.loading ? (
          <SkeletonRows rows={8} />
        ) : (
          <EmptyState title="Finding not found" body="It may belong to a scan that no longer exists." />
        )}
      </Drawer>
    </>
  );
}

const wheelStatus = (s: FindingStatus): WheelStatus => (s === 'planned' ? 'planned' : s === 'verify failed' || s === 'still detected' ? 'verify_failed' : s === 'open' ? 'open' : 'other');

const VIEW_LABEL: { value: VulnView; label: string }[] = [
  { value: 'terrain', label: 'Terrain' },
  { value: 'table', label: 'Table' },
  { value: 'asset', label: 'By asset' },
];

/** The view switch. On the wheel it sits in the panel header; elsewhere beside the page title. */
function ViewChips({ view, onChange, compact }: { view: VulnView; onChange: (v: VulnView) => void; compact?: boolean }): JSX.Element {
  const items = compact ? [{ value: 'wheel' as VulnView, label: 'Wheel' }, ...VIEW_LABEL] : view === 'terrain' ? VIEW_LABEL : [{ value: 'wheel' as VulnView, label: 'Wheel' }, ...VIEW_LABEL];
  return (
    <div className="flex gap-[6px]" role="group" aria-label="Vulnerability views">
      {items.map((v) => (
        <HeaderChip key={v.value} active={view === v.value} onClick={() => onChange(v.value)}>
          {v.label}
        </HeaderChip>
      ))}
    </div>
  );
}

function QueueRow({ r, i, active, onSelect }: { r: Ranked; i: number; active: boolean; onSelect: (id: string) => void }): JSX.Element {
  const f = r.finding;
  const cvss = f.cvss_score ?? f.ai_cvss_score ?? r.priority.base;
  const color = SEVERITY_HEX[f.severity];
  return (
    <li>
      <button onClick={() => onSelect(f.id)} className={cn('grid h-[36.6px] w-full grid-cols-[25px_minmax(0,1fr)_100px_32px] items-center gap-x-0 text-left', active && 'text-ink')}>
        <span className="font-mono text-[9px] text-ink-faint">#{i + 1}</span>
        <span className="min-w-0 pr-2">
          <span className={cn('block truncate text-[10.5px] font-medium leading-[13px]', active ? 'text-accent' : 'text-ink')}>{f.title}</span>
          <span className="block truncate text-[9px] leading-[12px] text-ink-muted">
            {f.target ?? '—'} · {exposureLabel(f)}
          </span>
        </span>
        <span className="h-[7px] overflow-hidden rounded-full bg-ink/[0.06]">
          <span className="bar-grow block h-full rounded-full" style={{ width: `${cvss * 10}%`, background: `linear-gradient(90deg, ${tint(color, 0.45)}, ${color})` }} />
        </span>
        <span className="text-right font-mono text-[10px] font-semibold" style={{ color }}>
          {cvss.toFixed(1)}
        </span>
      </button>
    </li>
  );
}

function FindingsTable({ ranked, plans, selectedId, onSelect, loading }: { ranked: Ranked[]; plans: Map<string, Remediation>; selectedId: string | null; onSelect: (id: string) => void; loading: boolean }): JSX.Element {
  return (
    <section className="card mt-[13px] overflow-hidden" aria-label="Ranked findings">
      <div className="grid grid-cols-[43px_minmax(0,1fr)_100px_75px_150px_70px] items-center border-b border-line px-[15px] pb-[7px] pt-[10px]" aria-hidden>
        <span className="th">Rank</span>
        <span className="th">Finding</span>
        <span className="th">Asset</span>
        <span className="th">CVSS</span>
        <span className="th">Exposure</span>
        <span className="th text-right">Status</span>
      </div>
      {loading ? (
        <SkeletonRows rows={6} />
      ) : ranked.length === 0 ? (
        <EmptyState title="No open findings" />
      ) : (
        <ol className="max-h-[282px] overflow-y-auto">
          {ranked.map((r, i) => {
            const f = r.finding;
            const cvss = f.cvss_score ?? f.ai_cvss_score;
            return (
              <li key={f.id}>
                <button
                  onClick={() => onSelect(f.id)}
                  className={cn(
                    'grid h-[28.4px] w-full grid-cols-[43px_minmax(0,1fr)_100px_75px_150px_70px] items-center border-b border-line px-[15px] text-left text-[11px] transition-colors hover:bg-raised/40',
                    f.id === selectedId && 'bg-accent/[0.05]',
                  )}
                >
                  <span className="font-mono text-[10px] text-ink-faint">#{i + 1}</span>
                  <span className="flex min-w-0 items-center gap-[6px]">
                    <span className="h-[6px] w-[6px] shrink-0 rounded-full" style={{ background: SEVERITY_HEX[f.severity] }} aria-hidden />
                    <span className="truncate text-ink">{f.title}</span>
                  </span>
                  <span className="truncate font-mono text-[10.5px] text-ink">{f.target ?? '—'}</span>
                  <span className="font-mono text-[10.5px]" style={{ color: SEVERITY_HEX[f.severity] }} title={cvss === null ? 'No CVSS from the scanner' : undefined}>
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
        </ol>
      )}
    </section>
  );
}
