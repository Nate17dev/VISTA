import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ScanLine,
  Layers,
  Network,
  ShieldAlert,
  History,
  Activity as ActivityIcon,
  CircleDot,
  Boxes,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import {
  Panel,
  PanelHeader,
  Badge,
  SeverityBadge,
  Tabs,
  LinkButton,
  DemoBadge,
  EmptyState,
  TableShell,
  Th,
  Td,
  Tr,
  Tooltip,
  ProgressBar,
} from '@/components/ui';
import { RiskDonut, Sparkline } from '@/components/charts';
import { MOCK_ASSETS } from '@/services/mock/assets';
import { MOCK_FINDINGS } from '@/services/mock/findings';
import { MOCK_SCANS } from '@/services/mock/scans';
import { MOCK_ACTIVITY } from '@/services/mock/org';
import {
  ASSET_TYPE_LABEL,
  ENV_CLASS,
  ENV_LABEL,
  FINDING_STATUS_CLASS,
  FINDING_STATUS_LABEL,
  SEVERITY_HEX,
  SEVERITY_LABEL,
  riskBand,
} from '@/utils/severity';
import { absoluteTime, duration, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { PortRecord, Severity } from '@/types';

type TabId = 'overview' | 'stack' | 'findings' | 'scans' | 'activity';

const PORT_RISK_CLASS: Record<Severity, string> = {
  critical: 'text-sev-critical',
  high: 'text-sev-high',
  medium: 'text-sev-medium',
  low: 'text-sev-low',
  info: 'text-ink-faint',
};

export function AssetDetail(): JSX.Element {
  const { assetId } = useParams();
  const [tab, setTab] = useState<TabId>('overview');
  const asset = MOCK_ASSETS.find((a) => a.id === assetId);

  const findings = useMemo(() => MOCK_FINDINGS.filter((f) => f.assetId === assetId), [assetId]);
  const scans = useMemo(() => MOCK_SCANS.filter((s) => s.assetId === assetId), [assetId]);
  const activity = useMemo(() => MOCK_ACTIVITY.filter((a) => a.target === asset?.name), [asset]);

  if (!asset) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Boxes className="h-8 w-8" />}
          title="Asset not found"
          description="That identifier is not in the current inventory."
          action={
            <LinkButton to="/targets" variant="secondary" size="sm">
              Back to targets
            </LinkButton>
          }
        />
      </div>
    );
  }

  const band = riskBand(asset.riskScore);
  const slices = (['critical', 'high', 'medium', 'low'] as Severity[])
    .map((severity) => ({ name: SEVERITY_LABEL[severity], value: asset.findingCounts[severity], severity }))
    .filter((s) => s.value > 0);

  const openPorts = asset.ports.filter((p) => p.state === 'open');

  return (
    <div>
      <PageHeader
        stage="discover"
        crumbs={[{ label: 'Targets & Assets', to: '/targets' }, { label: asset.name }]}
        title={asset.name}
        description={asset.description}
        meta={
          <>
            <span className="mono text-[12px] text-ink-muted">{asset.host}</span>
            <Badge size="xs" className={ENV_CLASS[asset.environment]}>
              {ENV_LABEL[asset.environment]}
            </Badge>
            <Badge size="xs" tone="muted">
              {ASSET_TYPE_LABEL[asset.type]}
            </Badge>
            <span className="text-[11px] text-ink-dim">Owner {asset.owner}</span>
            <span className="text-[11px] text-ink-dim">Last scan {timeAgo(asset.lastScanAt)}</span>
            <DemoBadge />
          </>
        }
        actions={
          asset.authorized ? (
            <LinkButton to={`/scans/configure?asset=${asset.id}`} variant="primary" icon={<ScanLine className="h-3.5 w-3.5" />}>
              Scan this asset
            </LinkButton>
          ) : (
            <Tooltip content="Authorization must be recorded before this asset can be scanned." side="left">
              <span className="inline-flex h-9 items-center gap-2 rounded-md border border-sev-medium/35 bg-sev-medium/[0.08] px-3.5 text-[13px] text-sev-medium">
                <Lock className="h-3.5 w-3.5" />
                Scanning blocked
              </span>
            </Tooltip>
          )
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        {/* Header stats */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
          <Panel accent className="px-5 py-4">
            <div className="flex items-start justify-between">
              <span className="eyebrow">Risk score</span>
              <span className={cn('text-[11px]', band.className)}>{band.label}</span>
            </div>
            <p className={cn('mono mt-2 text-[40px] font-semibold leading-none', band.className)}>{asset.riskScore || '—'}</p>
            <ProgressBar
              value={asset.riskScore}
              tone={asset.riskScore >= 75 ? 'bad' : asset.riskScore >= 55 ? 'warn' : 'accent'}
              className="mt-3"
            />
            {asset.riskTrend.length ? (
              <div className="mt-4">
                <p className="eyebrow mb-1.5">14-day trend</p>
                <Sparkline values={asset.riskTrend.map((p) => p.score)} color={band.hex} width={232} height={44} />
              </div>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {asset.tags.map((tag) => (
                <Badge key={tag} size="xs" tone="muted">
                  {tag}
                </Badge>
              ))}
            </div>
          </Panel>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Panel>
              <PanelHeader title="Vulnerability distribution" dense />
              <div className="px-4 py-4">
                {slices.length ? (
                  <RiskDonut data={slices} height={158} />
                ) : (
                  <EmptyState
                    title="No open findings on this asset"
                    description="Clean at the last scan. That is a point-in-time result, not a guarantee about today."
                    ask="What should I check on an asset with no open findings?"
                    className="py-6"
                  />
                )}
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="At a glance" dense />
              <dl className="space-y-2.5 px-4 py-4 text-[12px]">
                <Row label="Open services" value={String(openPorts.length)} />
                <Row label="Technologies detected" value={String(asset.technologies.length)} />
                <Row label="Components behind current" value={String(asset.technologies.filter((t) => t.outdated).length)} />
                <Row label="Scans run" value={String(scans.length)} />
                <Row label="Registered" value={timeAgo(asset.createdAt)} />
                <Row
                  label="Authorization"
                  value={
                    asset.authorized ? (
                      <span className="text-state-ok">{asset.authorizedBy ?? 'Recorded'}</span>
                    ) : (
                      <span className="text-sev-medium">Not recorded</span>
                    )
                  }
                />
              </dl>
            </Panel>
          </div>
        </section>

        <Panel className="overflow-hidden">
          <div className="px-5 pt-3">
            <Tabs
              value={tab}
              onChange={setTab}
              items={[
                { value: 'overview', label: 'Overview', icon: <CircleDot className="h-3.5 w-3.5" /> },
                {
                  value: 'stack',
                  label: 'Technology & ports',
                  icon: <Layers className="h-3.5 w-3.5" />,
                  count: asset.technologies.length + openPorts.length,
                },
                {
                  value: 'findings',
                  label: 'Vulnerabilities',
                  icon: <ShieldAlert className="h-3.5 w-3.5" />,
                  count: findings.length,
                },
                { value: 'scans', label: 'Scan history', icon: <History className="h-3.5 w-3.5" />, count: scans.length },
                { value: 'activity', label: 'Activity', icon: <ActivityIcon className="h-3.5 w-3.5" />, count: activity.length },
              ]}
            />
          </div>

          <div className="px-5 py-5">
            {tab === 'overview' ? (
              <div className="space-y-5">
                <div>
                  <p className="eyebrow mb-1.5">Description</p>
                  <p className="max-w-3xl text-[13px] leading-relaxed text-ink-muted">
                    {asset.description ?? 'No description recorded for this asset.'}
                  </p>
                </div>

                <div>
                  <p className="eyebrow mb-1.5">Authorization record</p>
                  <div
                    className={cn(
                      'flex max-w-3xl gap-3 rounded-card border px-4 py-3',
                      asset.authorized ? 'border-state-ok/25 bg-state-ok/[0.05]' : 'border-sev-medium/30 bg-sev-medium/[0.06]',
                    )}
                  >
                    <Lock className={cn('mt-0.5 h-4 w-4 shrink-0', asset.authorized ? 'text-state-ok' : 'text-sev-medium')} />
                    <p className="text-[12px] leading-relaxed text-ink-muted">
                      {asset.authorized ? (
                        <>
                          Testing authorized by <span className="text-ink">{asset.authorizedBy}</span> on{' '}
                          {absoluteTime(asset.authorizedAt)}. Scope is limited to{' '}
                          <span className="mono text-ink">{asset.host}</span>.
                        </>
                      ) : (
                        <>
                          No authorization is recorded for this asset, so every scan action is disabled. An owner-role user must
                          confirm written permission before testing can begin.
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-2">
                  <div>
                    <p className="eyebrow mb-2">Highest-severity findings</p>
                    {findings.length ? (
                      <ul className="space-y-1.5">
                        {[...findings]
                          .sort((a, b) => b.cvss - a.cvss)
                          .slice(0, 5)
                          .map((finding) => (
                            <li key={finding.id}>
                              <Link
                                to={`/vulnerabilities/${finding.id}`}
                                data-cursor="action"
                                className="flex items-center gap-3 rounded-card border border-hairline/45 bg-white/[0.015] px-3 py-2 transition-colors hover:border-accent/25"
                              >
                                <SeverityBadge severity={finding.severity} size="xs" showDot={false} />
                                <span className="min-w-0 flex-1 truncate text-[12px] text-ink-muted">{finding.title}</span>
                                <span className="mono shrink-0 text-[11px]" style={{ color: SEVERITY_HEX[finding.severity] }}>
                                  {finding.cvss.toFixed(1)}
                                </span>
                              </Link>
                            </li>
                          ))}
                      </ul>
                    ) : (
                      <p className="text-[12px] text-ink-dim">Nothing open on this asset.</p>
                    )}
                  </div>

                  <div>
                    <p className="eyebrow mb-2">Recent scans</p>
                    {scans.length ? (
                      <ul className="space-y-1.5">
                        {scans.slice(0, 5).map((scan) => (
                          <li key={scan.id}>
                            <Link
                              to={`/scans/${scan.id}`}
                              data-cursor="action"
                              className="flex items-center gap-3 rounded-card border border-hairline/45 bg-white/[0.015] px-3 py-2 transition-colors hover:border-accent/25"
                            >
                              <span className="mono shrink-0 text-[11px] text-ink-muted">{scan.reference}</span>
                              <span className="min-w-0 flex-1 truncate text-[12px] text-ink-faint">{scan.type} scan</span>
                              <span className="shrink-0 text-[10px] text-ink-dim">{timeAgo(scan.startedAt)}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-[12px] text-ink-dim">This asset has not been scanned yet.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : null}

            {tab === 'stack' ? (
              <div className="grid gap-5 lg:grid-cols-2">
                <div>
                  <p className="eyebrow mb-2.5 flex items-center gap-1.5">
                    <Layers className="h-3 w-3" />
                    Technology stack
                  </p>
                  {asset.technologies.length ? (
                    <ul className="space-y-2">
                      {asset.technologies.map((tech) => (
                        <li key={tech.name} className="rounded-card border border-hairline/45 bg-white/[0.015] px-3.5 py-2.5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="min-w-0">
                              <span className="block truncate text-[13px] text-ink">
                                {tech.name}
                                {tech.version ? (
                                  <span className="mono ml-1.5 text-[11px] text-ink-faint">{tech.version}</span>
                                ) : null}
                              </span>
                              <span className="block text-[11px] text-ink-dim">{tech.category}</span>
                            </span>
                            {tech.outdated ? (
                              <Badge size="xs" tone="warn">
                                Behind current
                              </Badge>
                            ) : null}
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                              <span className="block h-full rounded-full bg-accent/60" style={{ width: `${tech.confidence}%` }} />
                            </span>
                            <span className="mono shrink-0 text-[10px] text-ink-dim">{tech.confidence}% confidence</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[12px] text-ink-dim">No technology has been fingerprinted on this asset.</p>
                  )}
                </div>

                <div>
                  <p className="eyebrow mb-2.5 flex items-center gap-1.5">
                    <Network className="h-3 w-3" />
                    Ports &amp; services
                  </p>
                  {asset.ports.length ? (
                    <TableShell>
                      <thead>
                        <tr>
                          <Th>Port</Th>
                          <Th>Service</Th>
                          <Th className="hidden lg:table-cell">Product</Th>
                          <Th>State</Th>
                          <Th align="right">Risk</Th>
                        </tr>
                      </thead>
                      <tbody>
                        {asset.ports.map((port) => (
                          <PortRow key={`${port.port}-${port.protocol}`} port={port} />
                        ))}
                      </tbody>
                    </TableShell>
                  ) : (
                    <p className="text-[12px] text-ink-dim">
                      No port scan data — this asset type is assessed at the application layer.
                    </p>
                  )}
                </div>
              </div>
            ) : null}

            {tab === 'findings' ? (
              findings.length ? (
                <TableShell>
                  <thead>
                    <tr>
                      <Th>Severity</Th>
                      <Th>Vulnerability</Th>
                      <Th className="hidden lg:table-cell">Location</Th>
                      <Th align="right">CVSS</Th>
                      <Th>Status</Th>
                      <Th align="right">Detected</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...findings]
                      .sort((a, b) => b.cvss - a.cvss)
                      .map((finding) => (
                        <Tr key={finding.id}>
                          <Td>
                            <SeverityBadge severity={finding.severity} size="xs" />
                          </Td>
                          <Td className="max-w-[340px]">
                            <Link
                              to={`/vulnerabilities/${finding.id}`}
                              data-cursor="action"
                              className="block truncate text-[13px] text-ink hover:text-accent"
                            >
                              {finding.title}
                            </Link>
                            <span className="mono block text-[10px] text-ink-dim">{finding.reference}</span>
                          </Td>
                          <Td className="mono hidden max-w-[200px] truncate text-[11px] lg:table-cell">{finding.location}</Td>
                          <Td align="right" className="mono text-[12px]" style={{ color: SEVERITY_HEX[finding.severity] }}>
                            {finding.cvss.toFixed(1)}
                          </Td>
                          <Td>
                            <Badge size="xs" className={FINDING_STATUS_CLASS[finding.status]}>
                              {FINDING_STATUS_LABEL[finding.status]}
                            </Badge>
                          </Td>
                          <Td align="right" className="text-[11px]">
                            {timeAgo(finding.detectedAt)}
                          </Td>
                        </Tr>
                      ))}
                  </tbody>
                </TableShell>
              ) : (
                <EmptyState
                  icon={<ShieldAlert className="h-8 w-8" />}
                  title="No findings on this asset"
                  description="Either it is clean, or it has not been scanned deeply enough yet."
                />
              )
            ) : null}

            {tab === 'scans' ? (
              scans.length ? (
                <TableShell>
                  <thead>
                    <tr>
                      <Th>Scan</Th>
                      <Th>Profile</Th>
                      <Th>Status</Th>
                      <Th className="hidden lg:table-cell">Findings</Th>
                      <Th align="right">Duration</Th>
                      <Th align="right">Started</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {scans.map((scan) => (
                      <Tr key={scan.id}>
                        <Td>
                          <Link
                            to={`/scans/${scan.id}`}
                            data-cursor="action"
                            className="mono text-[12px] text-ink hover:text-accent"
                          >
                            {scan.reference}
                          </Link>
                          <span className="block text-[10px] text-ink-dim">{scan.triggeredBy}</span>
                        </Td>
                        <Td className="text-[12px] capitalize">{scan.type}</Td>
                        <Td>
                          <Badge
                            size="xs"
                            tone={
                              scan.status === 'completed'
                                ? 'ok'
                                : scan.status === 'failed'
                                  ? 'bad'
                                  : scan.status === 'running'
                                    ? 'accent'
                                    : 'muted'
                            }
                            dot
                          >
                            {scan.status}
                          </Badge>
                        </Td>
                        <Td className="hidden lg:table-cell">
                          <span className="flex items-center gap-2.5">
                            {(['critical', 'high', 'medium', 'low'] as const).map((sev) =>
                              scan.findingCounts[sev] ? (
                                <span key={sev} className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: SEVERITY_HEX[sev] }} />
                                  {scan.findingCounts[sev]}
                                </span>
                              ) : null,
                            )}
                          </span>
                        </Td>
                        <Td align="right" className="mono text-[12px]">
                          {scan.elapsedSec ? duration(scan.elapsedSec) : '—'}
                        </Td>
                        <Td align="right" className="text-[11px]" title={absoluteTime(scan.startedAt)}>
                          {timeAgo(scan.startedAt)}
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </TableShell>
              ) : (
                <EmptyState
                  icon={<History className="h-8 w-8" />}
                  title="No scans yet"
                  description="Configure a scan to build the first baseline for this asset."
                  action={
                    asset.authorized ? (
                      <LinkButton
                        to={`/scans/configure?asset=${asset.id}`}
                        variant="primary"
                        size="sm"
                        iconRight={<ArrowRight className="h-3.5 w-3.5" />}
                      >
                        Configure scan
                      </LinkButton>
                    ) : undefined
                  }
                />
              )
            ) : null}

            {tab === 'activity' ? (
              activity.length ? (
                <ol className="relative space-y-4 border-l border-hairline/45 pl-5">
                  {activity.map((entry) => (
                    <li key={entry.id} className="relative">
                      <span
                        className={cn(
                          'absolute -left-[25px] top-1 h-2 w-2 rounded-full ring-4 ring-surface-1',
                          entry.result === 'failure'
                            ? 'bg-sev-critical'
                            : entry.result === 'pending'
                              ? 'bg-sev-medium'
                              : 'bg-accent',
                        )}
                      />
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-[13px] text-ink">{entry.label}</span>
                        <span className="text-[11px] text-ink-dim">{absoluteTime(entry.ts)}</span>
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">{entry.detail}</p>
                      <p className="mono mt-1 text-[10px] text-ink-dim">
                        {entry.actor} · {entry.ip}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <EmptyState icon={<ActivityIcon className="h-8 w-8" />} title="No recorded activity for this asset" />
              )
            ) : null}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function PortRow({ port }: { port: PortRecord }): JSX.Element {
  return (
    <Tr>
      <Td className="mono text-[12px] text-ink">
        {port.port}
        <span className="ml-1 text-[10px] text-ink-dim">/{port.protocol}</span>
      </Td>
      <Td className="text-[12px]">{port.service}</Td>
      <Td className="hidden text-[12px] lg:table-cell">
        {port.product ?? '—'}
        {port.version ? <span className="mono ml-1 text-[10px] text-ink-dim">{port.version}</span> : null}
      </Td>
      <Td>
        <Badge size="xs" tone={port.state === 'open' ? 'warn' : port.state === 'filtered' ? 'neutral' : 'muted'} dot>
          {port.state}
        </Badge>
      </Td>
      <Td align="right" className={cn('text-[11px] capitalize', PORT_RISK_CLASS[port.risk])}>
        {port.risk}
      </Td>
    </Tr>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-ink-dim">{label}</dt>
      <dd className="truncate text-right text-ink-muted">{value}</dd>
    </div>
  );
}
