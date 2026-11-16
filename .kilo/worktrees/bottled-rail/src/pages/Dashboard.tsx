import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Flame,
  AlertTriangle,
  Info,
  ScanLine,
  Boxes,
  ListChecks,
  Timer,
  ArrowUpRight,
  Sparkles,
  Wrench,
  BadgeCheck,
  FileText,
  Radio,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Panel, PanelHeader, SeverityBadge, Badge, DemoBadge, SkeletonRows, Skeleton, Tooltip, LinkButton } from '@/components/ui';
import { KpiCard } from '@/components/common/KpiCard';
import { AiNotice } from '@/components/common/AiNotice';
import { PostureScore, TrendChart, RiskDonut, ActivityChart } from '@/components/charts';
import { TableShell, Th, Td, Tr } from '@/components/ui';
import { useAsync } from '@/hooks/useAsync';
import { snapshot } from '@/services/dashboard.service';
import { buildInsights, buildAiActivity, MTTR_TARGET_HOURS } from '@/services/insights.service';
import { AskVistaBar } from '@/components/common/AskVistaBar';
import { InsightCard } from '@/components/common/InsightCard';
import { AiActivityTimeline } from '@/components/common/AiActivityTimeline';
import { screenContextFor } from '@/components/robot';
import { timeAgo, absoluteTime } from '@/utils/format';
import { FINDING_STATUS_CLASS, FINDING_STATUS_LABEL, SEVERITY_HEX } from '@/utils/severity';
import { cn } from '@/utils/cn';
import type { FeedEvent } from '@/types';

const FEED_ICON: Record<FeedEvent['kind'], JSX.Element> = {
  scan: <ScanLine className="h-3.5 w-3.5" />,
  finding: <ShieldAlert className="h-3.5 w-3.5" />,
  ai: <Sparkles className="h-3.5 w-3.5" />,
  remediation: <Wrench className="h-3.5 w-3.5" />,
  verification: <BadgeCheck className="h-3.5 w-3.5" />,
  report: <FileText className="h-3.5 w-3.5" />,
  system: <Radio className="h-3.5 w-3.5" />,
};

const FEED_TONE: Record<FeedEvent['kind'], string> = {
  scan: 'text-accent border-accent/25 bg-accent/[0.08]',
  finding: 'text-sev-critical border-sev-critical/25 bg-sev-critical/[0.08]',
  ai: 'text-accent-indigo border-accent-indigo/25 bg-accent-indigo/[0.08]',
  remediation: 'text-accent-blue border-accent-blue/25 bg-accent-blue/[0.08]',
  verification: 'text-state-ok border-state-ok/25 bg-state-ok/[0.08]',
  report: 'text-ink-muted border-hairline/50 bg-white/[0.04]',
  system: 'text-sev-medium border-sev-medium/25 bg-sev-medium/[0.08]',
};

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function Dashboard(): JSX.Element {
  const { data, loading } = useAsync(() => snapshot(), []);

  // Both are derived from the records in the workspace, so they are computed
  // once per mount rather than fetched.
  const insights = useMemo(() => buildInsights(), []);
  const aiActivity = useMemo(() => buildAiActivity(7), []);
  const assistantContext = useMemo(() => screenContextFor('/dashboard'), []);

  return (
    <div>
      <PageHeader
        stage="discover"
        crumbs={[{ label: 'Dashboard' }]}
        title={`${greeting()}, Security Engineer`}
        description="Here's the current security posture across your authorized assets."
        meta={
          <>
            <DemoBadge label="Demo dataset — no live scan" />
            <span className="text-[11px] text-ink-dim">Snapshot {data ? absoluteTime(data.posture.generatedAt) : '—'}</span>
          </>
        }
        actions={
          <>
            <LinkButton to="/reports" icon={<FileText className="h-3.5 w-3.5" />}>
              Generate report
            </LinkButton>
            <LinkButton to="/scans/configure" variant="primary" icon={<ScanLine className="h-3.5 w-3.5" />}>
              New scan
            </LinkButton>
          </>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        {/* The command bar — the fastest route into the assistant */}
        <AskVistaBar context={assistantContext} />

        {/* Severity KPIs */}
        <section aria-label="Open findings by severity" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard
            label="Critical"
            value={data?.severityCounts.critical ?? 0}
            delta={data?.severityDelta.critical}
            accent={SEVERITY_HEX.critical}
            icon={<Flame className="h-4 w-4" />}
            hint="within 72h target"
            to="/vulnerabilities?severity=critical"
            spark={[2, 2, 3, 3, 2, 3, 4, 4, 3, 4, 4]}
          />
          <KpiCard
            label="High"
            value={data?.severityCounts.high ?? 0}
            delta={data?.severityDelta.high}
            accent={SEVERITY_HEX.high}
            icon={<ShieldAlert className="h-4 w-4" />}
            hint="2 awaiting approval"
            to="/vulnerabilities?severity=high"
            spark={[5, 6, 6, 7, 7, 8, 8, 9, 8, 8, 8]}
          />
          <KpiCard
            label="Medium"
            value={data?.severityCounts.medium ?? 0}
            delta={data?.severityDelta.medium}
            accent={SEVERITY_HEX.medium}
            icon={<AlertTriangle className="h-4 w-4" />}
            hint="backlog steady"
            to="/vulnerabilities?severity=medium"
            spark={[7, 8, 8, 9, 9, 10, 9, 9, 9, 8, 9]}
          />
          <KpiCard
            label="Low"
            value={data?.severityCounts.low ?? 0}
            delta={data?.severityDelta.low}
            accent={SEVERITY_HEX.low}
            icon={<Info className="h-4 w-4" />}
            hint="1 accepted risk"
            to="/vulnerabilities?severity=low"
            spark={[5, 5, 6, 6, 7, 7, 8, 7, 7, 6, 6]}
          />
        </section>

        {/* Operational KPIs */}
        <section aria-label="Operational metrics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard
            label="Active scans"
            value={data?.activeScans ?? 0}
            icon={<ScanLine className="h-4 w-4" />}
            hint="1 running · 1 queued"
            to="/scans"
            accent="#22d3ee"
          />
          <KpiCard
            label="Assets"
            value={data?.assets ?? 0}
            icon={<Boxes className="h-4 w-4" />}
            hint="1 awaiting authorization"
            to="/targets"
            accent="#8fa1bd"
          />
          <KpiCard
            label="Open findings"
            value={data?.openFindings ?? 0}
            icon={<ListChecks className="h-4 w-4" />}
            hint="across 7 assets"
            to="/vulnerabilities"
            accent="#8fa1bd"
          />
          {/* Measured from remediation timestamps — no sparkline, because
              there is no recorded history to draw one from. */}
          <KpiCard
            label="Mean time to remediate"
            value={data?.meanTimeToRemediateHours ?? 0}
            suffix="h"
            icon={<Timer className="h-4 w-4" />}
            hint={
              (data?.meanTimeToRemediateHours ?? 0) > MTTR_TARGET_HOURS
                ? `over the ${MTTR_TARGET_HOURS}h critical target`
                : `within the ${MTTR_TARGET_HOURS}h critical target`
            }
            accent={(data?.meanTimeToRemediateHours ?? 0) > MTTR_TARGET_HOURS ? '#ff9a3c' : '#2ee6a8'}
          />
        </section>

        {/* Posture + trend */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[300px_1fr]">
          <Panel accent className="flex flex-col items-center px-5 py-6">
            <div className="mb-2 flex w-full items-center justify-between">
              <span className="eyebrow">Security posture</span>
              <DemoBadge />
            </div>
            {loading || !data ? (
              <Skeleton className="my-6 h-[208px] w-[208px] rounded-full" />
            ) : (
              <PostureScore
                score={data.posture.score}
                delta={data.posture.delta}
                grade={data.posture.grade}
                label="Weighted composite"
              />
            )}
            <ul className="mt-5 w-full space-y-2.5">
              {(data?.posture.breakdown ?? []).map((row) => (
                <li key={row.label}>
                  <div className="flex items-baseline justify-between text-[11px]">
                    <span className="text-ink-muted">{row.label}</span>
                    <span className="mono text-ink-faint">{row.score}</span>
                  </div>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent"
                      style={{ width: `${row.score}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[10px] leading-relaxed text-ink-dim">
              A weighted composite of the five factors above. Illustrative — computed from the bundled demo dataset.
            </p>
          </Panel>

          <div className="grid grid-cols-1 gap-4">
            <Panel>
              <PanelHeader title="Vulnerability trend" subtitle="Open findings by severity, last 14 days" actions={<DemoBadge />} />
              <div className="px-4 pb-4 pt-3">
                {loading || !data ? <Skeleton className="h-[216px] w-full" /> : <TrendChart data={data.trend} />}
              </div>
            </Panel>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Panel>
                <PanelHeader title="Risk distribution" subtitle="Open findings by severity" />
                <div className="px-4 pb-5 pt-4">
                  {loading || !data ? <Skeleton className="h-[190px] w-full" /> : <RiskDonut data={data.riskDistribution} />}
                </div>
              </Panel>
              <Panel>
                <PanelHeader title="Recent scan activity" subtitle="Scans run and findings raised" />
                <div className="px-4 pb-4 pt-3">
                  {loading || !data ? <Skeleton className="h-[190px] w-full" /> : <ActivityChart data={data.scanActivity} />}
                </div>
              </Panel>
            </div>
          </div>
        </section>

        {/* Intelligence: what the engine concluded, and what it has been doing */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_330px]">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="eyebrow">VISTA AI insights</h2>
              <span className="text-[10px] text-ink-dim">Derived from this workspace · validate before acting</span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {insights.map((insight, i) => (
                <InsightCard
                  key={insight.id}
                  insight={insight}
                  className="animate-fade-up"
                  style={{ animationDelay: `${i * 55}ms` } as React.CSSProperties}
                />
              ))}
            </div>
          </div>

          <Panel className="flex max-h-[520px] flex-col overflow-hidden">
            <PanelHeader
              title="VISTA AI activity"
              subtitle="What the analysis engine has done"
              dense
              actions={<Sparkles className="h-3.5 w-3.5 text-accent/70" />}
            />
            <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-16 pt-3">
              <AiActivityTimeline entries={aiActivity} />
            </div>
          </Panel>
        </section>

        {/* Findings + feed */}
        <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_330px]">
          <Panel className="overflow-hidden">
            <PanelHeader
              title="Recent findings"
              subtitle="Newest first, across every authorized asset"
              actions={
                <Link
                  to="/vulnerabilities"
                  data-cursor="action"
                  className="inline-flex items-center gap-1 text-[11px] text-accent transition-colors hover:text-accent-soft"
                >
                  All findings
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              }
            />
            {loading || !data ? (
              <SkeletonRows rows={6} />
            ) : (
              <TableShell>
                <thead>
                  <tr>
                    <Th>Finding</Th>
                    <Th className="hidden md:table-cell">Asset</Th>
                    <Th>Severity</Th>
                    <Th align="right">CVSS</Th>
                    <Th className="hidden lg:table-cell">Status</Th>
                    <Th align="right" className="hidden sm:table-cell">
                      Detected
                    </Th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentFindings.map((finding) => (
                    <FindingRow key={finding.id} finding={finding} />
                  ))}
                </tbody>
              </TableShell>
            )}
          </Panel>

          <Panel className="flex max-h-[560px] flex-col overflow-hidden">
            <PanelHeader
              title="Live activity"
              subtitle="Everything the platform did, newest first"
              dense
              actions={
                <span className="inline-flex items-center gap-1.5 text-[10px] text-state-ok">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-state-ok opacity-60 motion-optional" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-state-ok" />
                  </span>
                  Live
                </span>
              }
            />
            <div className="min-h-0 flex-1 overflow-y-auto">
              {loading || !data
                ? Array.from({ length: 7 }, (_, i) => <Skeleton key={i} className="mx-4 my-3 h-10" />)
                : data.feed.map((event) => (
                    <Link
                      key={event.id}
                      to={(event.href ?? '#').replace('#', '')}
                      data-cursor="target"
                      className="flex gap-3 border-b border-hairline/20 px-4 py-2.5 transition-colors last:border-0 hover:bg-white/[0.03]"
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border',
                          FEED_TONE[event.kind],
                        )}
                      >
                        {FEED_ICON[event.kind]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[12px] font-medium text-ink">{event.title}</span>
                          {event.severity ? <SeverityBadge severity={event.severity} size="xs" showDot={false} /> : null}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-ink-faint">{event.detail}</span>
                      </span>
                      <span className="shrink-0 text-[10px] text-ink-dim">{timeAgo(event.ts)}</span>
                    </Link>
                  ))}
            </div>
            <div className="border-t border-hairline/40 px-4 py-2.5">
              <AiNotice />
              <p className="mt-2 text-[10px] leading-relaxed text-ink-dim">
                Findings raised by the correlation engine appear here as drafts and stay marked until an engineer validates them.
              </p>
            </div>
          </Panel>
        </section>
      </div>
    </div>
  );
}

function FindingRow({ finding }: { finding: import('@/types').Finding }): JSX.Element {
  return (
    <Tr>
      <Td className="max-w-[320px]">
        <Link to={`/vulnerabilities/${finding.id}`} data-cursor="action" className="group/link block">
          <span className="mono text-[11px] text-ink-dim">{finding.reference}</span>
          <span className="block truncate text-[13px] text-ink transition-colors group-hover/link:text-accent">
            {finding.title}
          </span>
        </Link>
      </Td>
      <Td className="hidden md:table-cell">
        <Link
          to={`/assets/${finding.assetId}`}
          data-cursor="action"
          className="block max-w-[180px] truncate text-[12px] hover:text-accent"
        >
          {finding.assetName}
        </Link>
        <span className="mono block truncate text-[10px] text-ink-dim">{finding.assetHost}</span>
      </Td>
      <Td>
        <SeverityBadge severity={finding.severity} size="xs" />
      </Td>
      <Td align="right">
        <Tooltip content={finding.cvssVector} side="left">
          <span className="mono text-[12px] text-ink">{finding.cvss.toFixed(1)}</span>
        </Tooltip>
      </Td>
      <Td className="hidden lg:table-cell">
        <Badge size="xs" className={FINDING_STATUS_CLASS[finding.status]}>
          {FINDING_STATUS_LABEL[finding.status]}
        </Badge>
      </Td>
      <Td align="right" className="hidden text-[11px] text-ink-faint sm:table-cell">
        {timeAgo(finding.detectedAt)}
      </Td>
    </Tr>
  );
}
