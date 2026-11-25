import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, Bug, Download, Search, SlidersHorizontal, X } from 'lucide-react';
import { HudFrame } from '@/components/HudFrame';
import { PriorityWheel } from '@/components/PriorityWheel';
import { VulnerabilityDetails } from '@/components/VulnerabilityDetails';
import { VulnerabilityTerrain } from '@/components/VulnerabilityTerrain';
import { useCurrentFindings, useFindings } from '@/app/data';
import { facetCounts, matches, sortRows, STATE_LABEL, toRows, type FindingFilter, type FindingState, type SortKey } from '@/lib/findings';
import { cn, SCANNER_LABEL, SEVERITIES, SEVERITY_LABEL, timeAgo } from '@/lib/format';
import type { Finding, ScannerName, Severity } from '@/lib/types';
import { Badge, Button, CvssChip, Drawer, EmptyState, ErrorState, PageHeader, ScannerBadge, Segmented, Select, SeverityDot, SkeletonRows, Tabs, TierBadge, VerifyBadge, VirtualList } from '@/ui';
import { PriorityView } from './vulnerabilities/PriorityView';

type VizMode = 'wheel' | 'terrain' | 'off';

const STATES: FindingState[] = ['open', 'verifying', 'still_detected', 'verify_failed', 'fixed'];
const SORTS: { value: SortKey; label: string }[] = [
  { value: 'priority', label: 'Priority' },
  { value: 'severity', label: 'Severity' },
  { value: 'cvss', label: 'CVSS' },
  { value: 'detected', label: 'Detected' },
  { value: 'title', label: 'Name' },
  { value: 'target', label: 'Asset' },
];

const set = <T extends string>(raw: string | null): Set<T> => new Set((raw ?? '').split(',').filter(Boolean) as T[]);

function exportCsv(findings: Finding[]): void {
  const esc = (v: unknown): string => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['title', 'severity', 'cvss', 'cvss_source', 'target', 'port', 'service', 'scanner', 'cve', 'cwe', 'status', 'detected_at', 'id'];
  const lines = [
    head.join(','),
    ...findings.map((f) =>
      [f.title, f.severity, f.cvss_score ?? f.ai_cvss_score, f.cvss_score !== null ? 'scanner' : f.ai_cvss_score !== null ? 'ai' : '', f.target, f.port, f.service, f.scanner, f.cve_ids.join(' '), f.cwe_ids.join(' '), f.verify_status, f.detected_at, f.id]
        .map(esc)
        .join(','),
    ),
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `vista-vulnerabilities-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function VulnerabilitiesPage(): JSX.Element {
  const { findingId } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const current = useCurrentFindings();
  const all = useFindings();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const view = params.get('view') === 'priority' ? 'priority' : 'register';
  const viz: VizMode = params.get('viz') === 'terrain' ? 'terrain' : params.get('viz') === 'off' ? 'off' : 'wheel';
  const scope = params.get('scope') === 'all' ? 'all' : 'current';
  const sort = (SORTS.some((s) => s.value === params.get('sort')) ? params.get('sort') : 'priority') as SortKey;
  const dir = params.get('dir') === 'asc' ? 'asc' : 'desc';
  const filter: FindingFilter = {
    query: params.get('q') ?? '',
    severities: set<Severity>(params.get('severity')),
    scanners: set<ScannerName>(params.get('scanner')),
    targets: set<string>(params.get('target')),
    states: set<FindingState>(params.get('status')),
  };

  const update = (patch: Record<string, string | null>): void => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };
  const toggle = (key: string, value: string): void => {
    const s = set<string>(params.get(key));
    if (s.has(value)) s.delete(value);
    else s.add(value);
    update({ [key]: [...s].join(',') || null });
  };

  const source = scope === 'all' ? all : current;
  const base = source.data;
  const facets = useMemo(() => facetCounts(base ?? []), [base]);
  // `filter`, `sort` and `dir` are all derived from the search params.
  const query = params.toString();
  const rows = useMemo(() => sortRows(toRows((base ?? []).filter((f) => matches(f, filter))), sort, dir), [base, query]);

  const selected = findingId ? (all.data ?? []).find((f) => f.id === findingId) ?? (current.data ?? []).find((f) => f.id === findingId) : undefined;
  const filtered = filter.query || filter.severities.size || filter.scanners.size || filter.targets.size || filter.states.size;
  const closeDetail = (): void => navigate({ pathname: '/vulnerabilities', search: params.toString() });

  return (
    <>
      <PageHeader
        eyebrow="03 · Finding normalization · CVSS prioritization"
        title="Vulnerabilities"
        description="Every finding from every scanner in one shape, ranked by how urgently it should be fixed."
        icon={<Bug className="h-5 w-5" />}
        actions={
          <Button icon={<Download className="h-4 w-4" />} disabled={!rows.length} onClick={() => exportCsv(rows.map((r) => r.finding))}>
            Export CSV
          </Button>
        }
      />

      <Tabs
        label="Vulnerability views"
        value={view}
        onChange={(v) => update({ view: v === 'register' ? null : v })}
        tabs={[
          { value: 'register', label: 'Register', count: base?.length },
          { value: 'priority', label: 'Priority queue' },
        ]}
      />

      <div className="mt-5">
        {view === 'priority' ? (
          <PriorityView findings={current.data} loading={current.loading} error={current.error} onRetry={current.refresh} />
        ) : (
          <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
            {/* facets: always shown on wide screens, behind a toggle on narrow ones */}
            <Button
              className="lg:hidden"
              icon={<SlidersHorizontal className="h-4 w-4" />}
              onClick={() => setFiltersOpen((o) => !o)}
              aria-expanded={filtersOpen}
              aria-controls="vuln-filters"
            >
              Filters{filtered ? ' · active' : ''}
            </Button>
            <aside id="vuln-filters" className={cn('space-y-4', !filtersOpen && 'hidden lg:block')} aria-label="Filters">
              <Segmented
                label="Scope"
                value={scope}
                onChange={(v) => update({ scope: v === 'current' ? null : v })}
                options={[
                  { value: 'current', label: 'Current' },
                  { value: 'all', label: 'All scans' },
                ]}
              />
              <p className="-mt-2 text-2xs leading-relaxed text-ink-faint">{scope === 'current' ? "Each target's latest scan." : 'Every scan, including repeats.'}</p>
              <Facet title="Severity">
                {SEVERITIES.filter((s) => facets.severities.get(s)).map((s) => (
                  <FacetOption key={s} active={filter.severities.has(s)} onClick={() => toggle('severity', s)} count={facets.severities.get(s) ?? 0}>
                    <SeverityDot severity={s} /> {SEVERITY_LABEL[s]}
                  </FacetOption>
                ))}
              </Facet>
              <Facet title="Status">
                {STATES.filter((s) => facets.states.get(s)).map((s) => (
                  <FacetOption key={s} active={filter.states.has(s)} onClick={() => toggle('status', s)} count={facets.states.get(s) ?? 0}>
                    {STATE_LABEL[s]}
                  </FacetOption>
                ))}
              </Facet>
              <Facet title="Scanner">
                {[...facets.scanners.entries()].map(([s, n]) => (
                  <FacetOption key={s} active={filter.scanners.has(s as ScannerName)} onClick={() => toggle('scanner', s)} count={n}>
                    {SCANNER_LABEL[s as ScannerName] ?? s}
                  </FacetOption>
                ))}
              </Facet>
              <Facet title="Asset">
                {[...facets.targets.entries()]
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 12)
                  .map(([t, n]) => (
                    <FacetOption key={t} active={filter.targets.has(t)} onClick={() => toggle('target', t)} count={n}>
                      <span className="truncate font-mono">{t}</span>
                    </FacetOption>
                  ))}
              </Facet>
            </aside>

            {/* register */}
            <HudFrame className="min-w-0 overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-3">
                <label className="flex h-8 min-w-[200px] flex-1 items-center gap-2 rounded-lg border border-line-strong bg-canvas/60 px-2.5 focus-within:border-accent/50">
                  <Search className="h-3.5 w-3.5 text-ink-faint" />
                  <input
                    value={filter.query}
                    onChange={(e) => update({ q: e.target.value || null })}
                    placeholder="Search name, CVE, CWE, host, port, template…"
                    aria-label="Search findings"
                    className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-faint"
                  />
                </label>
                <span className="flex items-center gap-1.5">
                  <ArrowDownWideNarrow className="h-3.5 w-3.5 text-ink-faint" aria-hidden />
                  <Select aria-label="Sort by" value={sort} onChange={(e) => update({ sort: e.target.value === 'priority' ? null : e.target.value })} className="h-8 w-[120px] text-xs">
                    {SORTS.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </Select>
                  <Button size="sm" variant="ghost" onClick={() => update({ dir: dir === 'desc' ? 'asc' : null })} aria-label={`Sort ${dir === 'desc' ? 'ascending' : 'descending'}`}>
                    {dir === 'desc' ? '↓' : '↑'}
                  </Button>
                </span>
                {filtered ? (
                  <Button size="sm" variant="ghost" icon={<X className="h-3.5 w-3.5" />} onClick={() => update({ q: null, severity: null, scanner: null, target: null, status: null })}>
                    Clear
                  </Button>
                ) : null}
                <Segmented
                  label="Visualization"
                  value={viz}
                  onChange={(v) => update({ viz: v === 'wheel' ? null : v })}
                  options={[
                    { value: 'wheel', label: 'Priority wheel' },
                    { value: 'terrain', label: 'Terrain' },
                    { value: 'off', label: 'List only' },
                  ]}
                />
              </div>
              {viz !== 'off' && rows.length > 0 && (
                <div className="border-b border-line px-4 py-4">
                  {viz === 'wheel' ? (
                    <PriorityWheel findings={rows.map((r) => r.finding)} selectedId={findingId ?? null} onSelect={(id) => navigate({ pathname: `/vulnerabilities/${id}`, search: params.toString() })} />
                  ) : (
                    <VulnerabilityTerrain findings={rows.map((r) => r.finding)} selectedId={findingId ?? null} onSelect={(id) => navigate({ pathname: `/vulnerabilities/${id}`, search: params.toString() })} />
                  )}
                </div>
              )}
              <div className="hidden grid-cols-[44px_minmax(0,1fr)_110px_64px_56px_80px] items-center gap-3 border-b border-line px-4 py-2 text-2xs font-semibold uppercase tracking-wider text-ink-faint md:grid" aria-hidden>
                <span>Tier</span>
                <span>Finding</span>
                <span>Status</span>
                <span className="text-right">CVSS</span>
                <span className="text-right">Prio</span>
                <span className="text-right">Detected</span>
              </div>
              {source.loading ? (
                <SkeletonRows rows={10} />
              ) : source.error && !base ? (
                <ErrorState error={source.error} onRetry={source.refresh} />
              ) : rows.length === 0 ? (
                <EmptyState icon={<Bug className="h-5 w-5" />} title={base?.length ? 'No findings match' : 'Awaiting scan'} body={base?.length ? 'Clear a filter to see more.' : 'Findings from every scanner appear here once a scan completes.'} />
              ) : (
                <VirtualList
                  label="Findings"
                  items={rows}
                  rowHeight={60}
                  height="calc(100vh - 360px)"
                  getKey={(r) => r.finding.id}
                  render={({ finding: f, priority: p }) => (
                    <button
                      onClick={() => navigate({ pathname: `/vulnerabilities/${f.id}`, search: params.toString() })}
                      className={cn(
                        'grid h-full w-full grid-cols-[44px_minmax(0,1fr)_64px] items-center gap-3 border-b border-line px-4 text-left transition-colors hover:bg-raised/50 md:grid-cols-[44px_minmax(0,1fr)_110px_64px_56px_80px]',
                        f.id === findingId && 'bg-accent/[0.07] shadow-inset-accent',
                      )}
                    >
                      <TierBadge tier={p.tier} />
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <SeverityDot severity={f.severity} />
                          <span className="truncate text-[13px] font-medium text-ink">{f.title}</span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-2 truncate font-mono text-[11px] text-ink-faint">
                          <span className="truncate">
                            {f.target}
                            {f.port ? `:${f.port}` : ''}
                          </span>
                          {f.scanner && <ScannerBadge scanner={f.scanner} />}
                          {f.cve_ids[0] && <span>{f.cve_ids[0]}</span>}
                          {!f.cve_ids[0] && f.cwe_ids[0] && <span>{f.cwe_ids[0]}</span>}
                          {f.kev_matches.length > 0 && (
                            <Badge tone="bad" title="On CISA's Known Exploited Vulnerabilities catalog">
                              KEV
                            </Badge>
                          )}
                        </span>
                      </span>
                      <span className="hidden md:block">
                        <VerifyBadge status={f.verify_status} />
                      </span>
                      <span className="text-right">
                        <CvssChip score={f.cvss_score} source={f.cvss_source} aiScore={f.ai_cvss_score} />
                      </span>
                      <span className="hidden text-right font-mono text-xs text-ink tabular md:block">{p.score.toFixed(1)}</span>
                      <span className="hidden text-right text-2xs text-ink-faint md:block">{timeAgo(f.detected_at)}</span>
                    </button>
                  )}
                />
              )}
              {base && (
                <p className="border-t border-line px-4 py-2 text-2xs text-ink-faint">
                  {rows.length} of {base.length} findings · {facets.states.get('open') ?? 0} {STATE_LABEL.open.toLowerCase()}
                </p>
              )}
            </HudFrame>
          </div>
        )}
      </div>

      <Drawer open={Boolean(findingId)} onClose={closeDetail} title={selected ? selected.title : 'Finding'}>
        {selected ? (
          <VulnerabilityDetails finding={selected} history={all.data} />
        ) : all.loading ? (
          <SkeletonRows rows={8} />
        ) : (
          <EmptyState title="Finding not found" body="It may belong to a scan that no longer exists." />
        )}
      </Drawer>
    </>
  );
}

function Facet({ title, children }: { title: string; children: React.ReactNode }): JSX.Element | null {
  const items = Array.isArray(children) ? children.filter(Boolean) : children;
  if (Array.isArray(items) && items.length === 0) return null;
  return (
    <section>
      <h3 className="label mb-1.5">{title}</h3>
      <ul className="space-y-0.5">{children}</ul>
    </section>
  );
}

function FacetOption({ active, onClick, count, children }: { active: boolean; onClick: () => void; count: number; children: React.ReactNode }): JSX.Element {
  return (
    <li>
      <button
        onClick={onClick}
        aria-pressed={active}
        className={cn(
          'flex h-7 w-full items-center gap-2 rounded-md px-2 text-left text-xs transition-colors',
          active ? 'bg-accent/[0.1] text-ink shadow-inset-accent' : 'text-ink-muted hover:bg-raised/70 hover:text-ink',
        )}
      >
        <span className="flex min-w-0 flex-1 items-center gap-2">{children}</span>
        <span className="font-mono text-2xs text-ink-faint tabular">{count}</span>
      </button>
    </li>
  );
}

