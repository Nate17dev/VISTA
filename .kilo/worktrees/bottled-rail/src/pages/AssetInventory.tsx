import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Boxes, Layers, Network, ShieldAlert, ArrowUpRight } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { FilterBar, FilterSelect } from '@/components/common/FilterBar';
import { Panel, PanelHeader, Badge, DemoBadge, EmptyState, LinkButton, Tooltip } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { MOCK_ASSETS } from '@/services/mock/assets';
import { ASSET_TYPE_LABEL, ENV_CLASS, ENV_LABEL, SEVERITY_DOT, SEVERITY_HEX, riskBand } from '@/utils/severity';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { AssetType, Environment } from '@/types';

/**
 * Asset intelligence view. Targets is the management list; this is the
 * inventory read — what is actually running out there, and where the risk
 * concentrates.
 */
export function AssetInventory(): JSX.Element {
  const [search, setSearch] = useState('');
  const [env, setEnv] = useState<Environment | 'all'>('all');
  const [type, setType] = useState<AssetType | 'all'>('all');
  const [sort, setSort] = useState<'risk' | 'findings' | 'recent'>('risk');

  const technologies = useMemo(() => {
    const tally = new Map<string, { count: number; outdated: number; category: string }>();
    for (const asset of MOCK_ASSETS) {
      for (const tech of asset.technologies) {
        const current = tally.get(tech.name) ?? { count: 0, outdated: 0, category: tech.category };
        tally.set(tech.name, {
          count: current.count + 1,
          outdated: current.outdated + (tech.outdated ? 1 : 0),
          category: tech.category,
        });
      }
    }
    return [...tally.entries()].sort((a, b) => b[1].count - a[1].count);
  }, []);

  const openPorts = useMemo(() => {
    const tally = new Map<number, { service: string; count: number; worst: string }>();
    for (const asset of MOCK_ASSETS) {
      for (const port of asset.ports) {
        if (port.state !== 'open') continue;
        const current = tally.get(port.port);
        tally.set(port.port, {
          service: port.service,
          count: (current?.count ?? 0) + 1,
          worst: current?.worst === 'high' ? 'high' : port.risk,
        });
      }
    }
    return [...tally.entries()].sort((a, b) => b[1].count - a[1].count).slice(0, 8);
  }, []);

  const rows = useMemo(() => {
    const filtered = MOCK_ASSETS.filter((asset) => {
      if (env !== 'all' && asset.environment !== env) return false;
      if (type !== 'all' && asset.type !== type) return false;
      if (search) {
        const needle = search.toLowerCase();
        const hay = [asset.name, asset.host, asset.owner, ...asset.tags, ...asset.technologies.map((t) => t.name)]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'findings') {
        const sum = (x: typeof a): number => x.findingCounts.critical * 100 + x.findingCounts.high * 10 + x.findingCounts.medium;
        return sum(b) - sum(a);
      }
      if (sort === 'recent') {
        return new Date(b.lastScanAt ?? 0).getTime() - new Date(a.lastScanAt ?? 0).getTime();
      }
      return b.riskScore - a.riskScore;
    });
  }, [search, env, type, sort]);

  const totals = MOCK_ASSETS.reduce(
    (acc, a) => ({
      critical: acc.critical + a.findingCounts.critical,
      high: acc.high + a.findingCounts.high,
      ports: acc.ports + a.ports.filter((p) => p.state === 'open').length,
    }),
    { critical: 0, high: 0, ports: 0 },
  );

  return (
    <div>
      <PageHeader
        stage="discover"
        crumbs={[{ label: 'Asset Inventory' }]}
        title="Asset inventory"
        description="What the estate actually runs — technology, exposed services and where the open findings sit."
        meta={
          <>
            <DemoBadge label="Demo inventory" />
            <span className="text-[11px] text-ink-dim">
              {MOCK_ASSETS.length} assets · {totals.ports} open services · {totals.critical + totals.high} critical/high findings
            </span>
          </>
        }
        actions={
          <LinkButton to="/targets" variant="secondary" iconRight={<ArrowUpRight className="h-3.5 w-3.5" />}>
            Manage targets
          </LinkButton>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_330px]">
          {/* Inventory */}
          <Panel className="overflow-hidden">
            <FilterBar
              search={search}
              onSearch={setSearch}
              placeholder="Search by asset, host, owner, tag or technology…"
              activeCount={[env, type].filter((v) => v !== 'all').length}
              onClear={() => {
                setEnv('all');
                setType('all');
              }}
              right={
                <FilterSelect
                  label="Sort"
                  value={sort}
                  onChange={setSort}
                  options={[
                    { value: 'risk', label: 'Highest risk' },
                    { value: 'findings', label: 'Most findings' },
                    { value: 'recent', label: 'Recently scanned' },
                  ]}
                />
              }
            >
              <FilterSelect
                label="Environment"
                value={env}
                onChange={setEnv}
                options={[
                  { value: 'all', label: 'All environments' },
                  { value: 'production', label: 'Production' },
                  { value: 'staging', label: 'Staging' },
                  { value: 'lab', label: 'Lab' },
                ]}
              />
              <FilterSelect
                label="Type"
                value={type}
                onChange={setType}
                options={[
                  { value: 'all', label: 'All types' },
                  { value: 'web-app', label: 'Web application' },
                  { value: 'api', label: 'API' },
                  { value: 'domain', label: 'Domain' },
                  { value: 'ip', label: 'IP address' },
                  { value: 'cloud', label: 'Cloud asset' },
                ]}
              />
            </FilterBar>

            {rows.length === 0 ? (
              <EmptyState
                title="No assets match these filters"
                description="Registered assets exist, but none match this environment, criticality and search combination."
                ask="Which assets in the inventory carry the most risk right now?"
              />
            ) : (
              <ul className="divide-y divide-hairline/25">
                {rows.map((asset) => {
                  const band = riskBand(asset.riskScore);
                  return (
                    <li key={asset.id}>
                      <Link
                        to={`/assets/${asset.id}`}
                        data-cursor="target"
                        className="block px-4 py-3.5 transition-colors hover:bg-white/[0.025] md:px-5"
                      >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[13.5px] font-medium text-ink">{asset.name}</span>
                              <Badge size="xs" className={ENV_CLASS[asset.environment]}>
                                {ENV_LABEL[asset.environment]}
                              </Badge>
                              <Badge size="xs" tone="muted">
                                {ASSET_TYPE_LABEL[asset.type]}
                              </Badge>
                              {!asset.authorized ? (
                                <Badge size="xs" tone="warn" dot>
                                  Unverified
                                </Badge>
                              ) : null}
                            </div>
                            <p className="mono mt-1 truncate text-[11px] text-ink-dim">{asset.host}</p>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {asset.technologies.slice(0, 4).map((tech) => (
                                <span
                                  key={tech.name}
                                  className={cn(
                                    'rounded border px-1.5 py-0.5 text-[10px]',
                                    tech.outdated ? 'border-sev-medium/30 text-sev-medium' : 'border-hairline/50 text-ink-faint',
                                  )}
                                >
                                  {tech.name}
                                  {tech.version ? ` ${tech.version}` : ''}
                                </span>
                              ))}
                              {asset.technologies.length > 4 ? (
                                <span className="text-[10px] text-ink-dim">+{asset.technologies.length - 4}</span>
                              ) : null}
                              {asset.technologies.length === 0 ? (
                                <span className="text-[10px] text-ink-dim">No technology detected yet</span>
                              ) : null}
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-5">
                            <div className="flex items-center gap-2.5">
                              {(['critical', 'high', 'medium', 'low'] as const).map((sev) =>
                                asset.findingCounts[sev] ? (
                                  <Tooltip key={sev} content={`${asset.findingCounts[sev]} ${sev}`} side="top">
                                    <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                                      <span className={cn('h-1.5 w-1.5 rounded-full', SEVERITY_DOT[sev])} />
                                      {asset.findingCounts[sev]}
                                    </span>
                                  </Tooltip>
                                ) : null,
                              )}
                            </div>

                            {asset.riskTrend.length ? (
                              <Sparkline values={asset.riskTrend.map((p) => p.score)} color={band.hex} width={78} height={28} />
                            ) : (
                              <span className="w-[78px] text-right text-[10px] text-ink-dim">No trend</span>
                            )}

                            <div className="w-16 text-right">
                              <p className={cn('mono text-[17px] font-semibold leading-none', band.className)}>
                                {asset.riskScore || '—'}
                              </p>
                              <p className="mt-1 text-[10px] text-ink-dim">{band.label}</p>
                            </div>

                            <div className="hidden w-24 text-right text-[11px] text-ink-dim xl:block">
                              {timeAgo(asset.lastScanAt)}
                            </div>
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {/* Aggregates */}
          <aside className="space-y-4">
            <Panel>
              <PanelHeader icon={<Layers className="h-4 w-4" />} title="Technology detected" subtitle="Across the estate" dense />
              <ul className="divide-y divide-hairline/25">
                {technologies.map(([name, meta]) => (
                  <li key={name} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12px] text-ink-muted">{name}</span>
                      <span className="block truncate text-[10px] text-ink-dim">{meta.category}</span>
                    </span>
                    {meta.outdated > 0 ? (
                      <Tooltip
                        content={`${meta.outdated} instance${meta.outdated === 1 ? '' : 's'} behind the current release branch`}
                        side="left"
                      >
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-sev-medium" />
                      </Tooltip>
                    ) : null}
                    <span className="mono shrink-0 text-[11px] text-ink-faint">{meta.count}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            <Panel>
              <PanelHeader
                icon={<Network className="h-4 w-4" />}
                title="Open services"
                subtitle="Ports responding across the estate"
                dense
              />
              <ul className="divide-y divide-hairline/25">
                {openPorts.map(([port, meta]) => (
                  <li key={port} className="flex items-center gap-3 px-4 py-2.5">
                    <span className="mono w-12 shrink-0 text-[12px] text-ink">{port}</span>
                    <span className="min-w-0 flex-1 truncate text-[12px] text-ink-muted">{meta.service}</span>
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ background: SEVERITY_HEX[(meta.worst as 'high' | 'medium' | 'low' | 'info') ?? 'info'] }}
                    />
                    <span className="mono shrink-0 text-[11px] text-ink-faint">{meta.count}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-hairline/40 px-4 py-2.5 text-[10px] leading-relaxed text-ink-dim">
                Counts reflect the most recent scan of each asset, not a continuous view.
              </p>
            </Panel>

            <Panel>
              <PanelHeader icon={<Boxes className="h-4 w-4" />} title="Coverage" dense />
              <dl className="space-y-2.5 px-4 py-3.5 text-[12px]">
                <Row
                  label="Authorized assets"
                  value={`${MOCK_ASSETS.filter((a) => a.authorized).length} of ${MOCK_ASSETS.length}`}
                />
                <Row
                  label="Scanned in last 7 days"
                  value={String(
                    MOCK_ASSETS.filter((a) => a.lastScanAt && Date.now() - new Date(a.lastScanAt).getTime() < 7 * 86_400_000)
                      .length,
                  )}
                />
                <Row label="Never scanned" value={String(MOCK_ASSETS.filter((a) => !a.lastScanAt).length)} />
                <Row label="Production assets" value={String(MOCK_ASSETS.filter((a) => a.environment === 'production').length)} />
              </dl>
            </Panel>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-ink-dim">{label}</dt>
      <dd className="mono text-ink-muted">{value}</dd>
    </div>
  );
}
