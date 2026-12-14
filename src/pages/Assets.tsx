import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { AssetCity } from '@/components/AssetCity';
import { AssetGalaxy, groupOf, type GalaxyGroup } from '@/components/AssetGalaxy';
import { band, NO_FINDINGS_HEX, ROLE_LABEL, SEV_HEX, useAssetModels, type AssetModel } from '@/components/AssetSkyline';
import { DemoNote } from '@/components/DemoNote';
import { SeverityMark } from '@/ui/SeverityMark';
import { RingGauge } from '@/components/RingGauge';
import { useAssets, useCurrentFindings, useScans } from '@/app/data';
import { cn, SEVERITY_LABEL, timeAgo, tint } from '@/lib/format';
import { prioritize } from '@/lib/priority';
import type { Asset, Severity } from '@/lib/types';
import { Button, EmptyState, ErrorState, HeaderChip, PageHeader, SkeletonRows } from '@/ui';
import { AuthorizeDialog, EditAssetDetails, ImportAssets, InventoryView, osLabel, RegisterAsset } from './assets/Inventory';

/* Assets: two approved views (design/references 05 Galaxy and 06 City),
 * plus the full inventory (Table) and a risk-ordered list. ?view= holds the
 * view, ?asset= the selected asset. Every figure comes from stored assets,
 * their current findings and their scans (components/AssetSkyline.tsx). */

type View = 'galaxy' | 'city' | 'table' | 'risk';
type Filter = 'all' | 'exposed' | 'unscanned' | 'production';

function exportAssets(models: AssetModel[]): void {
  const esc = (v: unknown): string => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    ['host', 'name', 'address', 'environment', 'owner', 'os', 'role', 'authorized', 'authorization_ref', 'risk', 'critical', 'high', 'medium', 'low', 'last_scan'].join(','),
    ...models.map((m) =>
      [m.asset.host, m.asset.name, m.address, m.asset.environment, m.asset.owner, m.asset.os?.source === 'operator' ? m.asset.os.name : m.asset.os ? `${m.asset.os.name} (nmap guess)` : '', ROLE_LABEL[m.role], m.asset.authorized, m.asset.authorization_ref, m.risk, m.counts.critical, m.counts.high, m.counts.medium, m.counts.low, m.lastScan?.started_at]
        .map(esc)
        .join(','),
    ),
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `vista-assets-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AssetsPage(): JSX.Element {
  const assets = useAssets();
  const scans = useScans();
  const findings = useCurrentFindings();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [registering, setRegistering] = useState(false);
  const [importing, setImporting] = useState(false);
  const models = useAssetModels(assets.data, findings.data, scans.data);

  const v = params.get('view');
  const view: View = v === 'city' || v === 'table' || v === 'risk' ? v : 'galaxy';
  const g = params.get('group');
  const by: GalaxyGroup = g === 'subnet' || g === 'exposure' || g === 'owner' ? g : 'role';
  const f = params.get('filter');
  const filter: Filter = f === 'exposed' || f === 'unscanned' || f === 'production' ? f : 'all';

  const set = (patch: Record<string, string | null>): void => {
    const next = new URLSearchParams(params);
    for (const [k, val] of Object.entries(patch)) {
      if (val === null) next.delete(k);
      else next.set(k, val);
    }
    setParams(next, { replace: true });
  };

  const counts = {
    exposed: models.filter((m) => m.exposed).length,
    unscanned: models.filter((m) => !m.lastScan).length,
    production: models.filter((m) => m.asset.environment === 'production').length,
  };
  const shown = useMemo(
    () =>
      models.filter((m) =>
        filter === 'exposed' ? m.exposed : filter === 'unscanned' ? !m.lastScan : filter === 'production' ? m.asset.environment === 'production' : true,
      ),
    [models, filter],
  );
  const byRisk = useMemo(
    () => [...shown].sort((a, b) => b.risk - a.risk || b.counts.critical - a.counts.critical || b.findings.length - a.findings.length || a.asset.host.localeCompare(b.asset.host)),
    [shown],
  );
  const selected = models.find((m) => m.asset.id === params.get('asset')) ?? byRisk[0];
  const select = (id: string): void => set({ asset: id });
  const loading = assets.loading || findings.loading || scans.loading;

  const viewChips = (withGalaxy: boolean): JSX.Element => (
    <div className="flex gap-[6px]" role="group" aria-label="Asset views">
      {(
        [
          ...(withGalaxy ? [['galaxy', 'Galaxy']] : []),
          ['city', 'City'],
          ['table', 'Table'],
          ['risk', 'By risk'],
        ] as [View, string][]
      ).map(([value, label]) => (
        <HeaderChip key={value} active={view === value} onClick={() => set({ view: value === 'galaxy' ? null : value })}>
          {label}
        </HeaderChip>
      ))}
    </div>
  );

  const header =
    view === 'galaxy' ? (
      <PageHeader
        title="Assets"
        description={`${models.length} assets · grouped by ${by} · colour = worst open finding · faded = not scanned in 14 days`}
        actions={
          <>
            <Button onClick={() => setImporting(true)} title="Add hosts from a CSV file or an nmap XML report">
              Import
            </Button>
            <Button variant="primary" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => setRegistering(true)}>
              Add asset
            </Button>
          </>
        }
        aside={
          <>
            <HeaderChip active={filter === 'all'} onClick={() => set({ filter: null })}>
              All {models.length}
            </HeaderChip>
            <HeaderChip active={filter === 'exposed'} onClick={() => set({ filter: filter === 'exposed' ? null : 'exposed' })} title="An open finding carries VISTA's exposure signal (HTTP response or sensitive port)">
              Exposed {counts.exposed}
            </HeaderChip>
            <HeaderChip active={filter === 'unscanned'} onClick={() => set({ filter: filter === 'unscanned' ? null : 'unscanned' })}>
              Unscanned {counts.unscanned}
            </HeaderChip>
            <HeaderChip active={filter === 'production'} onClick={() => set({ filter: filter === 'production' ? null : 'production' })} title="Declared production environment - VISTA's criticality signal">
              Production {counts.production}
            </HeaderChip>
          </>
        }
      />
    ) : (
      <PageHeader
        title="Assets"
        description={`${models.length} registered · ${counts.exposed} with an exposure signal · towers are assets: height = risk score, glowing beacon = exposure signal`}
        actions={
          <>
            <Button onClick={() => setImporting(true)} title="Add hosts from a CSV file or an nmap XML report">
              Import
            </Button>
            <Button disabled={!models.length} onClick={() => exportAssets(byRisk)}>
              Export
            </Button>
            <Button variant="primary" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => setRegistering(true)}>
              Register asset
            </Button>
          </>
        }
        aside={viewChips(true)}
      />
    );

  let body: JSX.Element;
  if (assets.error && !assets.data) body = <div className="card"><ErrorState error={assets.error} onRetry={assets.refresh} /></div>;
  else if (view === 'table') body = <InventoryView onRegister={() => setRegistering(true)} />;
  else if (view === 'risk') body = <RiskTable models={byRisk} selectedId={selected?.asset.id ?? null} onSelect={select} loading={loading} />;
  else if (view === 'city')
    body = (
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_358px]">
        <div className="min-w-0 space-y-[13px]">
          <CityPanel models={shown} total={models.length} selectedId={selected?.asset.id ?? null} onSelect={select} loading={loading} />
          <RiskTable models={byRisk} selectedId={selected?.asset.id ?? null} onSelect={select} loading={loading} compact />
        </div>
        {selected ? <CityDetail m={selected} onScan={() => navigate(`/scans?new=1&asset=${selected.asset.id}`)} /> : <EmptyAside loading={loading} />}
      </div>
    );
  else
    body = (
      <>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
          <section className="card relative flex h-[720px] flex-col overflow-hidden px-5 pb-[11px] pt-[11px] sm:h-[490px]" aria-label="Asset galaxy">
            <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="panel-title">Asset galaxy</h2>
                <p className="panel-sub mt-[3px]">Sphere size = environment · ring = worst open severity · drag to orbit</p>
              </div>
              <div className="flex flex-wrap gap-[6px]">
                <HeaderChip onClick={() => set({ view: 'city' })} title="Switch to the city view">
                  City
                </HeaderChip>
                <span className="mx-[2px] w-px bg-line-strong" aria-hidden />
                {(['role', 'subnet', 'owner', 'exposure'] as const).map((g) => (
                  <HeaderChip key={g} active={by === g} onClick={() => set({ group: g === 'role' ? null : g })}>
                    {g[0].toUpperCase() + g.slice(1)}
                  </HeaderChip>
                ))}
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-[52px] top-[118px] flex items-center sm:inset-0 sm:block">
              {loading ? (
                <SkeletonRows rows={6} />
              ) : shown.length === 0 ? (
                <EmptyState title={models.length ? 'No assets in this filter' : 'No assets registered'} body={models.length ? undefined : 'Register a host and record who authorized testing it.'} />
              ) : (
                <AssetGalaxy models={shown} by={by} selectedId={selected?.asset.id ?? null} onSelect={select} />
              )}
            </div>
            <div className="relative z-10 mt-auto flex flex-wrap items-center gap-x-[14px] gap-y-1 text-[10px] text-ink-muted">
              {(['critical', 'high', 'medium', 'low'] as Severity[]).map((s) => (
                <span key={s} className="flex items-center gap-[6px]">
                  <span className="h-[5px] w-[5px] rounded-full" style={{ background: SEV_HEX[s] }} aria-hidden />
                  {SEVERITY_LABEL[s]}
                </span>
              ))}
              <span className="flex items-center gap-[6px]">
                <span className="h-[5px] w-[5px] rounded-full" style={{ background: NO_FINDINGS_HEX }} aria-hidden />
                No open findings
              </span>
              <span className="flex items-center gap-[5px] text-ink-faint">
                <span className="h-[8px] w-[8px] rounded-full border border-dashed border-ink-faint" aria-hidden />
                dashed = not scanned in 14 d
              </span>
              <DemoNote className="ml-auto" />
            </div>
          </section>
          {selected ? (
            <GalaxyDetail m={selected} onScan={() => navigate(`/scans?new=1&asset=${selected.asset.id}`)} />
          ) : (
            <EmptyAside loading={loading} />
          )}
        </div>
        <GalaxyTable models={byRisk} by={by} selectedId={selected?.asset.id ?? null} onSelect={select} loading={loading} />
      </>
    );

  return (
    <>
      {header}
      {body}
      <RegisterAsset open={registering} onClose={() => setRegistering(false)} onCreated={(a: Asset) => set({ asset: a.id })} />
      <ImportAssets open={importing} onClose={() => setImporting(false)} />
    </>
  );
}

function EmptyAside({ loading }: { loading: boolean }): JSX.Element {
  return <aside className="card p-4 text-[11px] text-ink-faint">{loading ? <SkeletonRows rows={6} /> : 'Select an asset to see its details.'}</aside>;
}

/* ── galaxy ───────────────────────────────────────────────────────── */

function SevTag({ m }: { m: AssetModel }): JSX.Element {
  const color = m.worst ? SEV_HEX[m.worst] : NO_FINDINGS_HEX;
  return (
    <span className="inline-flex items-center gap-[5px] rounded-[3px] border px-[6px] text-[9px] uppercase leading-[15px]" style={{ color, borderColor: `${tint(color, 0.40)}`, background: `${tint(color, 0.12)}` }}>
      <span className="h-[5px] w-[5px] rounded-full" style={{ background: color }} aria-hidden />
      {m.worst ? `${SEVERITY_LABEL[m.worst]} open` : m.lastScan ? 'No open findings' : 'Not scanned'}
    </span>
  );
}

function GalaxyDetail({ m, onScan }: { m: AssetModel; onScan: () => void }): JSX.Element {
  const [authorizing, setAuthorizing] = useState(false);
  const [editing, setEditing] = useState(false);
  const os = osLabel(m.asset);
  const critical = m.worst === 'critical';
  const history = m.scans.filter((s) => s.status === 'completed' || s.status === 'partial');
  return (
    <aside
      className={cn('card flex min-h-0 flex-col px-5 pb-[13px] pt-[13px]', critical && 'border-sev-critical/70')}
      style={critical ? { boxShadow: '0 0 0 1px rgb(var(--sev-critical) / 0.25), 0 16px 40px -24px rgb(0 0 0 / 0.9)' } : undefined}
      aria-label="Selected asset"
    >
      <div className="flex items-center justify-between">
        <SevTag m={m} />
        {m.exposed && (
          <span className="rounded-[3px] border border-line-strong px-[6px] text-[9px] leading-[15px] text-ink-muted" title="An open finding carries VISTA's exposure signal">
            Exposure signal
          </span>
        )}
      </div>
      <h2 className="mt-[9px] text-[17px] font-semibold leading-[20px] text-ink">{m.asset.name || m.asset.host}</h2>
      <p className="mt-[3px] truncate font-mono text-[9.5px] text-ink-muted">{[m.address ?? 'address not reported', m.asset.host !== m.asset.name ? m.asset.host : null, m.asset.environment].filter(Boolean).join(' · ')}</p>

      <div className="mt-[10px] grid grid-cols-4 gap-[5px]">
        {(['critical', 'high', 'medium', 'low'] as Severity[]).map((s) => (
          <div key={s} className="flex h-[42px] flex-col items-center justify-center rounded-[4px] border border-line-strong bg-canvas/30">
            <span className="text-[15px] font-semibold leading-[17px]" style={{ color: SEV_HEX[s] }}>
              {m.counts[s]}
            </span>
            <span className="text-[8.5px] text-ink-faint">{SEVERITY_LABEL[s]}</span>
          </div>
        ))}
      </div>

      <p className="panel-title mt-5">Open services</p>
      <div className="mt-[6px] flex flex-wrap gap-[5px]">
        {m.services.length ? (
          m.services.map((s) => (
            <span key={`${s.port}/${s.protocol}`} className="rounded-[3px] bg-elevated/70 px-[6px] font-mono text-[9px] leading-[16px] text-ink">
              {s.port} {s.service ?? ''}
            </span>
          ))
        ) : (
          <span className="text-[10px] text-ink-faint">None reported by a scanner yet</span>
        )}
      </div>

      <p className="panel-title mt-5">Scan history</p>
      <Sparkline values={history.map((s) => s.finding_count)} />

      <dl className="mt-[10px] space-y-[5px] text-[10px]">
        <Meta label="Criticality">{m.asset.environment}</Meta>
        <Meta label="Owner" title={m.asset.owner ? undefined : 'Not recorded'}>
          {m.asset.owner ?? '—'}
        </Meta>
        <Meta label="OS" title={os.title}>
          {os.text}
        </Meta>
        <Meta label="Authorization">{m.asset.authorized ? `${m.asset.authorization_ref} · ${m.asset.authorized_by}` : 'not authorized'}</Meta>
        <Meta label="Last scan">{m.lastScan ? `${m.lastScan.id} · ${timeAgo(m.lastScan.started_at)} · ${m.lastScan.scanners.length} engines` : 'never'}</Meta>
      </dl>

      <div className="mt-auto grid grid-cols-2 gap-[8px] pt-3">
        {m.asset.authorized ? (
          <Button variant="primary" onClick={onScan}>
            Scan now
          </Button>
        ) : (
          <Button variant="primary" onClick={() => setAuthorizing(true)}>
            Authorize
          </Button>
        )}
        <Link to={`/vulnerabilities?view=table&target=${encodeURIComponent(m.asset.host)}`} className="flex h-[30px] items-center justify-center rounded-[6px] border border-line-strong bg-panel/60 text-[12px] text-ink hover:border-accent/40">
          Open findings
        </Link>
      </div>
      <button onClick={() => setEditing(true)} className="mt-[8px] self-start text-[10px] text-accent hover:underline">
        Edit details
      </button>
      <AuthorizeDialog asset={m.asset} open={authorizing} onClose={() => setAuthorizing(false)} />
      <EditAssetDetails asset={m.asset} open={editing} onClose={() => setEditing(false)} />
    </aside>
  );
}

function Meta({ label, children, title }: { label: string; children: React.ReactNode; title?: string }): JSX.Element {
  return (
    <div className="flex gap-[6px]" title={title}>
      <dt className="text-ink-faint">{label}</dt>
      <dd className="min-w-0 truncate text-ink-muted">{children}</dd>
    </div>
  );
}

/** Findings per completed scan, oldest first. */
function Sparkline({ values }: { values: number[] }): JSX.Element {
  if (values.length < 2)
    return <p className="mt-[6px] h-[50px] text-[10px] text-ink-faint">{values.length ? `One completed scan · ${values[0]} findings` : 'No completed scans yet'}</p>;
  const w = 278;
  const h = 50;
  const max = Math.max(...values, 1);
  const p = values.map((v, i) => [(i / (values.length - 1)) * (w - 8) + 4, h - 6 - (v / max) * (h - 14)]);
  const line = p.map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-[6px] block h-[50px] w-full" role="img" aria-label={`Findings per scan: ${values.join(', ')}`}>
      <polygon points={`4,${h} ${line} ${w - 4},${h}`} fill="rgb(var(--sev-critical))" fillOpacity={0.16} />
      <polyline points={line} fill="none" stroke="rgb(var(--sev-critical))" strokeWidth={1.4} />
      {p.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.2} fill="rgb(var(--sev-critical))" />
      ))}
    </svg>
  );
}

function GalaxyTable({ models, by, selectedId, onSelect, loading }: { models: AssetModel[]; by: GalaxyGroup; selectedId: string | null; onSelect: (id: string) => void; loading: boolean }): JSX.Element {
  const [q, setQ] = useState('');
  const rows = models.filter((m) => !q.trim() || [m.asset.host, m.asset.name, m.address, ROLE_LABEL[m.role]].some((v) => v?.toLowerCase().includes(q.trim().toLowerCase())));
  const cols = 'grid-cols-[minmax(0,1fr)_108px_117px_125px_150px_70px]';
  return (
    <section className="card mt-5 overflow-hidden px-5" aria-label="Assets in view">
      <div className="flex items-center justify-between pt-[10px]">
        <h2 className="text-[11.5px] font-medium text-ink">Assets in view</h2>
        <label className="flex h-[22px] w-[216px] items-center gap-[6px] rounded-[5px] border border-line-strong bg-canvas/40 px-[8px]">
          <Search className="h-[10px] w-[10px] text-ink-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name, IP, tag..." aria-label="Filter assets" className="min-w-0 flex-1 bg-transparent text-[10px] outline-none placeholder:text-ink-faint" />
        </label>
      </div>
      <div className={cn('grid pb-[6px] pt-[9px]', cols)} aria-hidden>
        <span className="th">Asset</span>
        <span className="th">Address</span>
        <span className="th">{by === 'role' ? 'Role' : 'Group'}</span>
        <span className="th">Worst finding</span>
        <span className="th">Findings</span>
        <span className="th text-right">Last scan</span>
      </div>
      {loading ? (
        <SkeletonRows rows={5} />
      ) : rows.length === 0 ? (
        <p className="border-t border-line py-[14px] text-center text-[11px] text-ink-faint">{models.length ? 'No assets match this filter.' : 'No assets registered yet.'}</p>
      ) : (
        <ul className="max-h-[256px] overflow-y-auto">
          {rows.map((m) => (
            <li key={m.asset.id}>
              <button onClick={() => onSelect(m.asset.id)} className={cn('grid h-[28.3px] w-full items-center border-t border-line text-left text-[11px] hover:bg-raised/40', cols, m.asset.id === selectedId && 'bg-raised/50')}>
                <span className="truncate text-ink">{m.asset.name || m.asset.host}</span>
                <span className="font-mono text-[10.5px] text-ink-muted">{m.address ?? '—'}</span>
                <span className="truncate text-ink-muted">{groupOf(m, by)}</span>
                <span className="flex items-center gap-[6px] text-ink-muted">
                  {m.worst ? <SeverityMark severity={m.worst} size={9} /> : <span className="h-[7px] w-[7px] rounded-full ring-2 ring-inset" style={{ color: NO_FINDINGS_HEX, boxShadow: `inset 0 0 0 2px ${NO_FINDINGS_HEX}` }} aria-hidden />}
                  {m.worst ? { critical: 'crit', high: 'high', medium: 'med', low: 'low', info: 'info', unclassified: 'n/c' }[m.worst] : 'none'}
                </span>
                <span className="text-ink-muted">
                  {m.lastScan ? (m.findings.length ? `${m.findings.length} · ${m.counts.critical ? `${m.counts.critical} crit` : `${m.counts.high} high`}` : '0') : 'not scanned'}
                </span>
                <span className={cn('text-right', m.lastScan ? 'text-ink-muted' : 'text-warn')}>{m.lastScan ? timeAgo(m.lastScan.started_at) : 'never'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/* ── city ─────────────────────────────────────────────────────────── */

function CityPanel({ models, total, selectedId, onSelect, loading }: { models: AssetModel[]; total: number; selectedId: string | null; onSelect: (id: string) => void; loading: boolean }): JSX.Element {
  // Only assets a scanner has reported an address for have a subnet to stand on.
  const placed = models.filter((m) => m.address);
  const avg = models.length ? Math.round(models.reduce((n, m) => n + m.risk, 0) / models.length) : 0;
  const kpis: [string, string, string?][] = [
    [String(models.length), 'assets'],
    [String(models.filter((m) => m.exposed).length), 'exposure signal'],
    [String(avg), 'avg risk'],
    [String(models.filter((m) => !m.asset.authorized).length), 'not authorized', 'Registered but not authorized for scanning'],
  ];
  return (
    <section className="card relative flex h-[490px] flex-col overflow-hidden px-5 pb-[11px] pt-[11px]" aria-label="Asset city">
      <div className="flex gap-[22px]">
        {kpis.map(([value, label, title]) => (
          <div key={label} title={title}>
            <p className="text-[20px] font-semibold leading-[24px] text-ink">{value}</p>
            <p className="text-[9.5px] text-ink-muted">{label}</p>
          </div>
        ))}
      </div>
      <div className="relative min-h-0 flex-1 py-[6px]">
        {loading ? <SkeletonRows rows={6} /> : placed.length ? <AssetCity models={placed} selectedId={selectedId} onSelect={onSelect} fit /> : <EmptyState title="No scanned assets yet" body="Assets appear here once a scan reports their address." />}
      </div>
      <div className="flex items-center gap-[14px] text-[10px] text-ink-muted">
        {[80, 65, 50, 20].map((s) => (
          <span key={s} className="flex items-center gap-[6px]">
            <span className="h-[5px] w-[5px] rounded-full" style={{ background: band(s).color }} aria-hidden />
            {band(s).label}
          </span>
        ))}
        <span className="ml-auto flex items-center gap-2 font-mono text-[9px] text-ink-faint">
          <DemoNote />
          <span>
            {placed.length} of {total} shown
          </span>
        </span>
      </div>
    </section>
  );
}

function CityDetail({ m, onScan }: { m: AssetModel; onScan: () => void }): JSX.Element {
  const { color } = band(m.risk);
  const linked = [...m.findings].sort((a, b) => prioritize(b).score - prioritize(a).score);
  const [editing, setEditing] = useState(false);
  const os = osLabel(m.asset);
  return (
    <aside className="card flex min-h-0 flex-col px-5 pb-[13px] pt-[15px]" aria-label="Selected asset">
      <div className="flex items-start justify-between">
        <div>
          <p className="panel-title">Selected asset</p>
          <h2 className="mt-[6px] text-[17px] font-semibold leading-[20px] text-ink">{m.asset.name || m.asset.host}</h2>
          <p className="mt-[4px] font-mono text-[9.5px] text-ink-muted">{[m.address ?? 'address not reported', m.address ? m.subnet : null].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="relative">
          <RingGauge fraction={m.risk / 100} value={String(m.risk)} color={color} size={72} />
          <span className="absolute inset-x-0 bottom-[17px] text-center text-[8px] text-ink-faint">risk</span>
        </div>
      </div>

      <p className="panel-title mt-[14px]">Why this score</p>
      <ul className="mt-[8px] space-y-[9px]">
        {m.factors.map((f) => (
          <li key={f.label} className="grid grid-cols-[minmax(0,1fr)_177px] items-center text-[10.5px] text-ink-muted">
            <span className="truncate">{f.label}</span>
            <span className="h-[4px] overflow-hidden rounded-full bg-elevated">
              <span className="block h-full rounded-full" style={{ width: `${Math.round(f.value * 100)}%`, background: f.color }} />
            </span>
          </li>
        ))}
      </ul>

      <dl className="mt-[14px] space-y-[8px] text-[10.5px]">
        <Row label="Type">{ROLE_LABEL[m.role]}</Row>
        <Row label="OS" title={os.title}>
          {os.text}
        </Row>
        <Row label="Owner" title={m.asset.owner ? undefined : 'Not recorded'}>
          {m.asset.owner ?? '—'}
        </Row>
        <Row label="Details">
          <button onClick={() => setEditing(true)} className="text-[10px] text-accent hover:underline">
            Edit
          </button>
        </Row>
        <Row label="Authorization">
          <span className={cn('rounded-[3px] border px-[6px] text-[9px] leading-[15px]', m.asset.authorized ? 'border-ok/40 bg-ok/10 text-ok' : 'border-line-strong text-ink-muted')}>
            {m.asset.authorized ? (m.asset.authorization_ref ?? 'authorized') : 'not authorized'}
          </span>
        </Row>
      </dl>

      <p className="panel-title mt-[14px]">Services &amp; exposure</p>
      <ul className="mt-[8px] space-y-[6px]">
        {m.services.length ? (
          m.services.map((s) => (
            <li key={`${s.port}/${s.protocol}`} className="flex h-[30px] items-center gap-3 rounded-[5px] border border-line-strong bg-canvas/30 px-[12px] text-[10.5px]">
              <span className="w-[38px] font-mono font-semibold text-ink">{s.port}</span>
              <span className="flex-1 truncate text-ink-muted">{s.service ?? 'unknown service'}</span>
              <span className={cn('rounded-[3px] border px-[5px] text-[8.5px] leading-[14px]', s.exposed ? 'border-sev-high/40 bg-sev-high/10 text-sev-high' : 'border-line-strong text-ink-muted')}>
                {s.exposed ? 'Exposed' : 'Internal'}
              </span>
            </li>
          ))
        ) : (
          <li className="text-[10px] text-ink-faint">No services reported yet</li>
        )}
      </ul>

      <p className="panel-title mt-[14px]">Linked vulnerabilities · {linked.length}</p>
      <ul className="mt-[8px] min-h-0 space-y-[6px] overflow-y-auto">
        {linked.slice(0, 4).map((f) => {
          const cvss = f.cvss_score ?? f.ai_cvss_score;
          return (
            <li key={f.id}>
              <Link to={`/vulnerabilities?selected=${f.id}`} className="flex h-[30px] items-center gap-[10px] rounded-[5px] border border-line-strong bg-canvas/30 px-[10px] text-[10.5px] hover:border-accent/40">
                <span className="rounded-[3px] border px-[5px] font-mono text-[9px]" style={{ color: SEV_HEX[f.severity], borderColor: `${tint(SEV_HEX[f.severity], 0.40)}` }}>
                  {cvss === null ? '—' : cvss.toFixed(1)}
                </span>
                <span className="flex-1 truncate text-ink">{f.title}</span>
                <span className="font-mono text-[8.5px] text-ink-faint">{f.cve_ids[0] ?? f.cwe_ids[0] ?? ''}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto grid grid-cols-2 gap-[8px] pt-3">
        <Button disabled={!m.asset.authorized} title={m.asset.authorized ? undefined : 'Authorize this asset before scanning'} onClick={onScan}>
          Scan asset
        </Button>
        <Link to="/attack-surface" className="flex h-[30px] items-center justify-center rounded-[6px] bg-primary text-[12px] text-on-primary shadow-glow-primary hover:bg-primary-soft">
          View on graph
        </Link>
      </div>
      <EditAssetDetails asset={m.asset} open={editing} onClose={() => setEditing(false)} />
    </aside>
  );
}

function Row({ label, children, title }: { label: string; children: React.ReactNode; title?: string }): JSX.Element {
  return (
    <div className="flex items-center justify-between" title={title}>
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

function RiskTable({ models, selectedId, onSelect, loading, compact }: { models: AssetModel[]; selectedId: string | null; onSelect: (id: string) => void; loading: boolean; compact?: boolean }): JSX.Element {
  const cols = 'grid-cols-[137px_142px_158px_142px_minmax(0,1fr)_150px]';
  return (
    <section className="card overflow-hidden px-5" aria-label="Assets by risk">
      <div className={cn('grid pb-[7px] pt-[11px]', cols)} aria-hidden>
        <span className="th">Asset</span>
        <span className="th">Address</span>
        <span className="th">Type</span>
        <span className="th">Exposure</span>
        <span className="th">Crit / High / Med</span>
        <span className="th">Risk</span>
      </div>
      {loading ? (
        <SkeletonRows rows={5} />
      ) : models.length === 0 ? (
        <EmptyState title="No assets" />
      ) : (
        <ul className={cn('overflow-y-auto', compact ? 'max-h-[294px]' : 'max-h-[calc(100vh-260px)]')}>
          {models.map((m) => {
            const { color } = band(m.risk);
            return (
              <li key={m.asset.id}>
                <button onClick={() => onSelect(m.asset.id)} className={cn('grid h-[32.6px] w-full items-center border-t border-line text-left text-[11px] hover:bg-raised/40', cols, m.asset.id === selectedId && 'bg-raised/50')}>
                  <span className="truncate pl-[7px] text-ink">{m.asset.name || m.asset.host}</span>
                  <span className="font-mono text-[10.5px] text-ink-muted">{m.address ?? '—'}</span>
                  <span className="truncate text-ink-muted">{ROLE_LABEL[m.role]}</span>
                  <span>
                    <span className={cn('rounded-[3px] border px-[5px] text-[8.5px] leading-[14px]', m.exposed ? 'border-sev-high/40 bg-sev-high/10 text-sev-high' : 'border-line-strong text-ink-muted')}>
                      {m.exposed ? 'Exposed' : 'Internal'}
                    </span>
                  </span>
                  <span className="font-mono text-[10.5px] text-sev-critical">
                    {m.counts.critical} / {m.counts.high} / {m.counts.medium}
                  </span>
                  <span className="flex items-center justify-end gap-[12px] pr-[8px]">
                    <span className="h-[4px] w-[112px] overflow-hidden rounded-full bg-elevated">
                      <span className="block h-full rounded-full" style={{ width: `${m.risk}%`, background: color }} />
                    </span>
                    <span className="w-[20px] text-right font-mono text-[10.5px]" style={{ color }}>
                      {m.risk}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
