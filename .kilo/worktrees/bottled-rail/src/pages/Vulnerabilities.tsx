import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldAlert, Download, ExternalLink, Flame, AlertTriangle, Info, Globe, Zap } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { FilterBar, FilterSelect } from '@/components/common/FilterBar';
import {
  Panel,
  TableShell,
  Th,
  Td,
  Tr,
  Badge,
  SeverityBadge,
  CvssMeter,
  DemoBadge,
  EmptyState,
  Button,
  Tooltip,
  Drawer,
  useToast,
} from '@/components/ui';
import { MOCK_FINDINGS } from '@/services/mock/findings';
import { MOCK_ASSETS } from '@/services/mock/assets';
import { FindingDetailBody } from './VulnerabilityDetail';
import { FINDING_STATUS_CLASS, FINDING_STATUS_LABEL, SCANNER_LABEL, SEVERITY_HEX, SEVERITY_LABEL } from '@/utils/severity';
import { timeAgo, absoluteTime } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { FindingStatus, ScannerId, Severity } from '@/types';

type SortKey = 'severity' | 'cvss' | 'detected' | 'asset';

const SEVERITY_RANK: Record<Severity, number> = { critical: 4, high: 3, medium: 2, low: 1, info: 0 };

export function Vulnerabilities(): JSX.Element {
  const [params, setParams] = useSearchParams();
  const { push } = useToast();

  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState<Severity | 'all'>((params.get('severity') as Severity) ?? 'all');
  const [status, setStatus] = useState<FindingStatus | 'all'>('all');
  const [assetId, setAssetId] = useState<string>('all');
  const [source, setSource] = useState<ScannerId | 'all'>('all');
  const [minCvss, setMinCvss] = useState<'all' | '4' | '7' | '9'>('all');
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'severity', dir: 'desc' });
  const [drawerId, setDrawerId] = useState<string | null>(null);

  const open = MOCK_FINDINGS.filter((f) => !['resolved', 'false-positive'].includes(f.status));
  const counts = (['critical', 'high', 'medium', 'low'] as const).reduce(
    (acc, sev) => ({ ...acc, [sev]: open.filter((f) => f.severity === sev).length }),
    {} as Record<'critical' | 'high' | 'medium' | 'low', number>,
  );

  const filtered = useMemo(() => {
    const rows = MOCK_FINDINGS.filter((f) => {
      if (severity !== 'all' && f.severity !== severity) return false;
      if (status !== 'all' && f.status !== status) return false;
      if (assetId !== 'all' && f.assetId !== assetId) return false;
      if (source !== 'all' && f.source !== source) return false;
      if (minCvss !== 'all' && f.cvss < Number(minCvss)) return false;
      if (search) {
        const needle = search.toLowerCase();
        const hay = [f.title, f.reference, f.cve ?? '', f.cwe ?? '', f.assetName, f.assetHost, f.location, ...f.tags]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    const dir = sort.dir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      switch (sort.key) {
        case 'cvss':
          return (a.cvss - b.cvss) * dir;
        case 'detected':
          return (new Date(a.detectedAt).getTime() - new Date(b.detectedAt).getTime()) * dir;
        case 'asset':
          return a.assetName.localeCompare(b.assetName) * dir;
        default:
          return (SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity] || a.cvss - b.cvss) * dir;
      }
    });
  }, [search, severity, status, assetId, source, minCvss, sort]);

  const activeFilters = [severity, status, assetId, source, minCvss].filter((v) => v !== 'all').length;
  const drawerFinding = MOCK_FINDINGS.find((f) => f.id === drawerId) ?? null;

  const toggleSort = (key: SortKey): void =>
    setSort((current) => ({ key, dir: current.key === key && current.dir === 'desc' ? 'asc' : 'desc' }));

  return (
    <div>
      <PageHeader
        stage="prioritize"
        crumbs={[{ label: 'Vulnerabilities' }]}
        title="Vulnerabilities"
        description="Every finding across the authorized estate, ranked by what a competent attacker would reach first."
        meta={
          <>
            <DemoBadge label="Demo findings" />
            <span className="text-[11px] text-ink-dim">
              {open.length} open · {MOCK_FINDINGS.length - open.length} closed
            </span>
          </>
        }
        actions={
          <Button
            variant="secondary"
            icon={<Download className="h-3.5 w-3.5" />}
            onClick={() =>
              push({
                tone: 'info',
                title: 'Export queued',
                detail: 'A live deployment streams this from /api/vulnerabilities?format=csv.',
              })
            }
          >
            Export
          </Button>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {(['critical', 'high', 'medium', 'low'] as const).map((sev) => {
            const active = severity === sev;
            return (
              <button
                key={sev}
                onClick={() => setSeverity(active ? 'all' : sev)}
                data-cursor="target"
                className={cn(
                  'panel relative overflow-hidden px-4 py-3.5 text-left transition-all duration-200',
                  active ? 'border-accent/40' : 'hover:border-hairline-strong/50',
                )}
              >
                <span
                  className="pointer-events-none absolute inset-x-0 top-0 h-px"
                  style={{ background: `linear-gradient(90deg, transparent, ${SEVERITY_HEX[sev]}, transparent)` }}
                />
                <div className="flex items-center justify-between">
                  <span className="eyebrow">{SEVERITY_LABEL[sev]}</span>
                  <span style={{ color: SEVERITY_HEX[sev] }}>
                    {sev === 'critical' ? (
                      <Flame className="h-4 w-4" />
                    ) : sev === 'high' ? (
                      <ShieldAlert className="h-4 w-4" />
                    ) : sev === 'medium' ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : (
                      <Info className="h-4 w-4" />
                    )}
                  </span>
                </div>
                <p className="mono mt-2.5 text-[28px] font-semibold leading-none" style={{ color: SEVERITY_HEX[sev] }}>
                  {counts[sev]}
                </p>
                <p className="mt-2 text-[11px] text-ink-faint">{active ? 'Filtering by this severity' : 'Click to filter'}</p>
              </button>
            );
          })}
        </section>

        <Panel className="overflow-hidden">
          <FilterBar
            search={search}
            onSearch={setSearch}
            placeholder="Search title, reference, CVE, CWE, asset or tag…"
            activeCount={activeFilters}
            onClear={() => {
              setSeverity('all');
              setStatus('all');
              setAssetId('all');
              setSource('all');
              setMinCvss('all');
              setParams({});
            }}
            right={
              <span className="text-[11px] text-ink-dim">
                {filtered.length} of {MOCK_FINDINGS.length}
              </span>
            }
          >
            <FilterSelect
              label="Severity"
              value={severity}
              onChange={setSeverity}
              options={[
                { value: 'all', label: 'Any severity' },
                { value: 'critical', label: 'Critical' },
                { value: 'high', label: 'High' },
                { value: 'medium', label: 'Medium' },
                { value: 'low', label: 'Low' },
              ]}
            />
            <FilterSelect
              label="CVSS"
              value={minCvss}
              onChange={setMinCvss}
              options={[
                { value: 'all', label: 'Any CVSS' },
                { value: '4', label: 'CVSS 4.0+' },
                { value: '7', label: 'CVSS 7.0+' },
                { value: '9', label: 'CVSS 9.0+' },
              ]}
            />
            <FilterSelect
              label="Asset"
              value={assetId}
              onChange={setAssetId}
              options={[{ value: 'all', label: 'All assets' }, ...MOCK_ASSETS.map((a) => ({ value: a.id, label: a.name }))]}
            />
            <FilterSelect
              label="Status"
              value={status}
              onChange={setStatus}
              options={[
                { value: 'all', label: 'Any status' },
                ...(Object.keys(FINDING_STATUS_LABEL) as FindingStatus[]).map((s) => ({
                  value: s,
                  label: FINDING_STATUS_LABEL[s],
                })),
              ]}
            />
            <FilterSelect
              label="Scanner"
              value={source}
              onChange={setSource}
              options={[
                { value: 'all', label: 'Any scanner' },
                { value: 'nmap', label: 'Nmap' },
                { value: 'nuclei', label: 'Nuclei' },
                { value: 'nikto', label: 'Nikto' },
                { value: 'zap', label: 'OWASP ZAP' },
                { value: 'ai-engine', label: 'AI Engine' },
              ]}
            />
          </FilterBar>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<ShieldAlert className="h-8 w-8" />}
              title="No findings match these filters"
              description="Nothing in the current dataset matches. Widen the filters to see the full queue."
            />
          ) : (
            <>
              <div className="hidden md:block">
                <TableShell>
                  <thead>
                    <tr>
                      <Th sortable direction={sort.key === 'severity' ? sort.dir : null} onSort={() => toggleSort('severity')}>
                        Severity
                      </Th>
                      <Th>Vulnerability</Th>
                      <Th sortable direction={sort.key === 'asset' ? sort.dir : null} onSort={() => toggleSort('asset')}>
                        Asset
                      </Th>
                      <Th className="hidden xl:table-cell">CVE / CWE</Th>
                      <Th
                        align="right"
                        sortable
                        direction={sort.key === 'cvss' ? sort.dir : null}
                        onSort={() => toggleSort('cvss')}
                      >
                        CVSS
                      </Th>
                      <Th className="hidden lg:table-cell">Source</Th>
                      <Th>Status</Th>
                      <Th
                        align="right"
                        sortable
                        direction={sort.key === 'detected' ? sort.dir : null}
                        onSort={() => toggleSort('detected')}
                      >
                        Detected
                      </Th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((finding) => (
                      <Tr key={finding.id} onClick={() => setDrawerId(finding.id)} accent={SEVERITY_HEX[finding.severity]}>
                        <Td>
                          <SeverityBadge severity={finding.severity} size="xs" />
                        </Td>
                        <Td className="max-w-[340px]">
                          <span className="mono block text-[10px] text-ink-dim">{finding.reference}</span>
                          <span className="block truncate text-[13px] text-ink group-hover:text-accent">{finding.title}</span>
                          <span className="mt-0.5 flex items-center gap-2">
                            {finding.internetFacing ? (
                              <Tooltip content="Reachable from outside the perimeter" side="top">
                                <span className="inline-flex items-center gap-1 text-[10px] text-sev-high">
                                  <Globe className="h-2.5 w-2.5" />
                                  Internet-facing
                                </span>
                              </Tooltip>
                            ) : null}
                            {finding.exploitAvailable ? (
                              <Tooltip content="A public proof of concept exists for this defect class" side="top">
                                <span className="inline-flex items-center gap-1 text-[10px] text-sev-critical">
                                  <Zap className="h-2.5 w-2.5" />
                                  Exploit available
                                </span>
                              </Tooltip>
                            ) : null}
                          </span>
                        </Td>
                        <Td>
                          <span className="block max-w-[170px] truncate text-[12px]">{finding.assetName}</span>
                          <span className="mono block max-w-[170px] truncate text-[10px] text-ink-dim">{finding.location}</span>
                        </Td>
                        <Td className="hidden xl:table-cell">
                          <span className="mono block text-[11px] text-ink-muted">{finding.cve ?? '—'}</span>
                          <span className="mono block text-[10px] text-ink-dim">{finding.cwe ?? ''}</span>
                        </Td>
                        <Td align="right">
                          <Tooltip content={finding.cvssVector} side="left">
                            <CvssMeter score={finding.cvss} severity={finding.severity} />
                          </Tooltip>
                        </Td>
                        <Td className="hidden text-[11px] lg:table-cell">{SCANNER_LABEL[finding.source]}</Td>
                        <Td>
                          <Badge size="xs" className={FINDING_STATUS_CLASS[finding.status]}>
                            {FINDING_STATUS_LABEL[finding.status]}
                          </Badge>
                        </Td>
                        <Td align="right" className="text-[11px]" title={absoluteTime(finding.detectedAt)}>
                          {timeAgo(finding.detectedAt)}
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </TableShell>
              </div>

              <ul className="divide-y divide-hairline/25 md:hidden">
                {filtered.map((finding) => (
                  <li key={finding.id}>
                    <button
                      onClick={() => setDrawerId(finding.id)}
                      data-cursor="target"
                      className="block w-full px-4 py-3 text-left"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <SeverityBadge severity={finding.severity} size="xs" />
                        <span className="mono text-[13px]" style={{ color: SEVERITY_HEX[finding.severity] }}>
                          {finding.cvss.toFixed(1)}
                        </span>
                      </div>
                      <p className="mt-2 text-[13px] leading-snug text-ink">{finding.title}</p>
                      <p className="mt-1 truncate text-[11px] text-ink-faint">{finding.assetName}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <Badge size="xs" className={FINDING_STATUS_CLASS[finding.status]}>
                          {FINDING_STATUS_LABEL[finding.status]}
                        </Badge>
                        <span className="text-[10px] text-ink-dim">{timeAgo(finding.detectedAt)}</span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>

      <Drawer open={Boolean(drawerFinding)} onClose={() => setDrawerId(null)} label="Vulnerability detail">
        {drawerFinding ? (
          <FindingDetailBody
            finding={drawerFinding}
            onClose={() => setDrawerId(null)}
            headerAction={
              <Link
                to={`/vulnerabilities/${drawerFinding.id}`}
                onClick={() => setDrawerId(null)}
                data-cursor="action"
                className="inline-flex items-center gap-1.5 rounded-md border border-hairline/60 px-2.5 py-1.5 text-[11px] text-ink-muted transition-colors hover:border-accent/35 hover:text-accent"
              >
                Open full page
                <ExternalLink className="h-3 w-3" />
              </Link>
            }
          />
        ) : null}
      </Drawer>
    </div>
  );
}
