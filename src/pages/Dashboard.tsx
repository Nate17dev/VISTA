import { StageTrack } from '@/components/StageTrack';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BrainCircuit, FileText, Gauge, Radar, Server, ShieldCheck, Target, Wrench } from 'lucide-react';
import { ActivityTimeline } from '@/components/ActivityTimeline';
import { HudFrame } from '@/components/HudFrame';
import { SecurityScore } from '@/components/SecurityScore';
import { StatusIndicator, type StatusTone } from '@/components/StatusIndicator';
import { ThreatSpectrum } from '@/components/ThreatSpectrum';
import { isActiveScan, isFinishedScan, useActivity, useAiConfig, useAssets, useCurrentFindings, useFindings, useRemediations, useScanners, useScans } from '@/app/data';
import { useSession } from '@/app/session';
import { cn, formatDateTime, plural, severityCounts, timeAgo } from '@/lib/format';
import { pipelineFor } from '@/lib/pipeline';
import { rank } from '@/lib/priority';
import type { Finding, Scan, Severity } from '@/lib/types';
import { Button, Card, CardHeader, CvssChip, EmptyState, ErrorState, PageHeader, SectionLabel, SeverityBadge, SkeletonRows, TierBadge } from '@/ui';
import { ScoreTrend, SeverityBars } from '@/ui/Charts';

/** Each target's latest finished scan - the current picture, not history. */
function latestByTarget(scans: Scan[]): Scan[] {
  const map = new Map<string, Scan>();
  for (const s of scans) {
    if (!isFinishedScan(s) || s.core_score === null) continue;
    const seen = map.get(s.target);
    if (!seen || (s.started_at ?? '') > (seen.started_at ?? '')) map.set(s.target, s);
  }
  return [...map.values()];
}

export function DashboardPage(): JSX.Element {
  const navigate = useNavigate();
  const { mode } = useSession();
  const scans = useScans();
  const assets = useAssets();
  const current = useCurrentFindings();
  const all = useFindings();

  const open = useMemo(() => (current.data ?? []).filter((f) => f.verify_status !== 'FIXED'), [current.data]);
  const counts = useMemo(() => severityCounts(open), [open]);
  const resolved = useMemo(() => (all.data ?? []).filter((f) => f.verify_status === 'FIXED').length, [all.data]);
  const latest = useMemo(() => latestByTarget(scans.data ?? []), [scans.data]);
  const score = latest.length ? latest.reduce((n, s) => n + (s.core_score ?? 0), 0) / latest.length : null;

  const firstRun = mode !== 'offline' && scans.data?.length === 0 && assets.data?.length === 0;

  return (
    <>
      <PageHeader
        eyebrow="01 · Command"
        title="Command Center"
        description="Where every authorized target stands, and what the pipeline is doing right now."
        icon={<Gauge className="h-5 w-5" />}
        actions={
          <>
            <Button icon={<FileText className="h-4 w-4" />} onClick={() => navigate('/reports')}>
              Reports
            </Button>
            <Button variant="primary" icon={<Radar className="h-4 w-4" />} onClick={() => navigate('/scans?new=1')}>
              New scan
            </Button>
          </>
        }
      />

      {scans.error && !scans.data ? (
        <Card>
          <ErrorState error={scans.error} onRetry={scans.refresh} />
        </Card>
      ) : firstRun ? (
        <FirstRun />
      ) : (
        <div className="space-y-6">
          <div>
            <SectionLabel>01 · Security posture</SectionLabel>
            <HudFrame designation="Live readout" className="relative p-6">
              <div className="pointer-events-none absolute inset-0 tech-grid opacity-[0.18] [mask-image:radial-gradient(circle_at_16%_30%,black,transparent_62%)]" aria-hidden />
              <div className="radar-sweep pointer-events-none absolute -left-12 -top-12 h-64 w-64 opacity-70 [mask-image:radial-gradient(circle_at_44%_44%,black,transparent_68%)]" aria-hidden />
              <div className="relative grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
                <div className="flex flex-wrap items-center gap-6">
                  <SecurityScore score={score} caption={latest.length ? `${plural(latest.length, 'target')}` : undefined} />
                  <dl className="flex gap-7">
                    <div>
                      <dt className="label">Open</dt>
                      <dd className="mt-1 font-display text-2xl font-semibold leading-none tabular text-ink">{current.loading ? '—' : open.length}</dd>
                    </div>
                    <div>
                      <dt className="label" title="Verified fixed by a re-scan">
                        Fixed
                      </dt>
                      <dd className="mt-1 font-display text-2xl font-semibold leading-none tabular text-ok">{all.loading ? '—' : resolved}</dd>
                    </div>
                  </dl>
                </div>
                <div className="min-w-0 border-t border-line pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <p className="text-xs leading-relaxed text-ink-muted">
                    Average of each target&apos;s latest scan. 100 means nothing was found; each finding lowers it by its severity.
                  </p>
                  <p className="label mt-5">Threat spectrum · open findings</p>
                  <div className="mt-2.5">
                    <ThreatSpectrum counts={counts} total={open.length} loading={current.loading} />
                  </div>
                </div>
              </div>
            </HudFrame>
          </div>

          <div>
            <SectionLabel>02 · Live operations</SectionLabel>
            <OperationsStrip />
          </div>

          <LatestPipeline scans={scans.data} findings={all.data} />

          <div>
            <SectionLabel>03 · Priority &amp; activity</SectionLabel>
            <div className="grid gap-5 [&>*]:min-w-0 xl:grid-cols-3">
              <FixFirst findings={open} loading={current.loading} error={current.error} onRetry={current.refresh} />
              <RecentActivity />
            </div>
          </div>

          <div>
            <SectionLabel>04 · Trend &amp; exposure</SectionLabel>
            <div className="grid gap-5 [&>*]:min-w-0 xl:grid-cols-2">
              <Card>
                <CardHeader title="Score over time" subtitle="Core score of every finished scan" />
                <div className="p-4">
                  <ScoreChart scans={scans.data} />
                </div>
              </Card>
              <RiskByTarget findings={open} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/** Live operational state: scans, assets, AI, remediation, verification. */
function OperationsStrip(): JSX.Element {
  const scans = useScans().data;
  const assets = useAssets().data;
  const findings = useCurrentFindings().data;
  const remediations = useRemediations().data;
  const ai = useAiConfig();
  const scanners = useScanners().data?.scanners;

  const running = scans?.filter(isActiveScan) ?? [];
  const authorized = assets?.filter((a) => a.authorized).length ?? 0;
  const open = findings?.filter((f) => f.verify_status !== 'FIXED') ?? [];
  const analysed = open.filter((f) => f.has_ai_analysis).length;
  const proposed = remediations?.filter((r) => r.status === 'proposed').length ?? 0;
  const approved = remediations?.filter((r) => r.status === 'approved').length ?? 0;
  const verifying = findings?.filter((f) => f.verify_status === 'VERIFYING').length ?? 0;
  const still = findings?.filter((f) => f.verify_status === 'STILL_DETECTED').length ?? 0;
  const engines = scanners?.filter((s) => s.available).length;

  const aiReady = ai.data ? ai.data.settings.enabled && ai.data.key.configured : null;

  const rows: { icon: JSX.Element; label: string; tone: StatusTone; state: string; detail: string; to: string; live?: boolean }[] = [
    {
      icon: <Radar className="h-3.5 w-3.5" />,
      label: 'Scans',
      tone: running.length ? 'accent' : 'idle',
      state: running.length ? 'Running' : 'Idle',
      detail: running.length ? `${plural(running.length, 'scan')} · ${running[0].target}` : `${scans?.length ?? 0} recorded`,
      to: '/scans',
      live: running.length > 0,
    },
    {
      icon: <Target className="h-3.5 w-3.5" />,
      label: 'Assets',
      tone: assets?.length ? (authorized ? 'ok' : 'warn') : 'idle',
      state: assets?.length ? `${authorized}/${assets.length}` : 'None',
      detail: 'authorized for scanning',
      to: '/assets',
    },
    {
      icon: <Server className="h-3.5 w-3.5" />,
      label: 'Engines',
      tone: engines === undefined ? 'idle' : engines > 0 ? 'ok' : 'bad',
      state: engines === undefined ? '—' : `${engines}/${scanners?.length}`,
      detail: 'scanners available',
      to: '/tools',
    },
    {
      icon: <BrainCircuit className="h-3.5 w-3.5" />,
      label: 'AI analysis',
      tone: aiReady === null ? 'idle' : aiReady ? 'ai' : 'warn',
      state: aiReady === null ? 'Unknown' : aiReady ? 'Ready' : 'Not configured',
      detail: open.length ? `${analysed}/${open.length} open analysed` : 'NVIDIA NIM',
      to: aiReady ? '/analyst' : '/settings/ai',
    },
    {
      icon: <Wrench className="h-3.5 w-3.5" />,
      label: 'Remediation',
      tone: proposed ? 'ai' : approved ? 'accent' : 'idle',
      state: proposed ? `${proposed} to review` : approved ? `${approved} to apply` : 'Clear',
      detail: 'awaiting a person',
      to: '/remediation',
    },
    {
      icon: <ShieldCheck className="h-3.5 w-3.5" />,
      label: 'Verification',
      tone: verifying ? 'accent' : still ? 'bad' : 'idle',
      state: verifying ? 'Re-testing' : still ? `${still} still detected` : 'Idle',
      detail: verifying ? plural(verifying, 'finding') : 're-tests after fixes',
      to: '/vulnerabilities?status=still_detected',
      live: verifying > 0,
    },
  ];

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6" aria-label="Operational status">
      {rows.map((r, i) => (
        <motion.li key={r.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, type: 'spring', stiffness: 260, damping: 24 }}>
          <Link
            to={r.to}
            className="group card relative block h-full overflow-hidden px-4 pb-3.5 pt-4 transition-transform duration-200 hover:-translate-y-0.5"
            style={{ '--tone': OPS_TONE[r.tone] } as React.CSSProperties}
          >
            {/* a tone-coloured line along the top, brighter while live */}
            <span className={cn('absolute inset-x-0 top-0 h-[2px]', r.live && 'ops-live')} style={{ background: `linear-gradient(90deg, transparent, rgb(var(--tone) / ${r.tone === 'idle' ? 0.25 : 0.9}), transparent)` }} aria-hidden />
            <span className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" style={{ background: 'rgb(var(--tone) / 0.25)' }} aria-hidden />
            <p className="flex items-center gap-2 text-ink-faint">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110" style={{ background: 'rgb(var(--tone) / 0.14)', color: 'rgb(var(--tone))' }}>
                {r.icon}
              </span>
              <span className="label">{r.label}</span>
            </p>
            <div className="mt-2.5">
              <StatusIndicator tone={r.tone} label={r.state} live={r.live} />
            </div>
            <p className="mt-1 truncate text-2xs text-ink-faint">{r.detail}</p>
          </Link>
        </motion.li>
      ))}
    </ul>
  );
}

const OPS_TONE: Record<StatusTone, string> = {
  ok: 'var(--c-ok)',
  warn: 'var(--c-warn)',
  bad: 'var(--c-bad)',
  accent: 'var(--c-accent)',
  ai: 'var(--c-ai)',
  idle: 'var(--c-ink-faint)',
};

function LatestPipeline({ scans, findings }: { scans: Scan[] | undefined; findings: Finding[] | undefined }): JSX.Element | null {
  const remediations = useRemediations().data;
  const scanners = useScanners().data?.scanners;
  const scan = scans?.find(isActiveScan) ?? scans?.[0];
  if (!scan) return null;
  const stages = pipelineFor(scan, findings, remediations, scanners);
  return (
    <Card>
      <CardHeader
        title={isActiveScan(scan) ? 'Pipeline · live' : 'Pipeline · latest scan'}
        subtitle={
          <span className="font-mono">
            {scan.requested_target} · {isActiveScan(scan) ? `started ${timeAgo(scan.started_at)}` : formatDateTime(scan.started_at)}
          </span>
        }
        actions={
          <Link to={`/scans/${scan.id}`} className="text-xs text-accent hover:underline">
            Open scan →
          </Link>
        }
      />
      <div className="p-4">
        <StageTrack stages={stages} label="Pipeline" />
      </div>
    </Card>
  );
}

function FirstRun(): JSX.Element {
  const steps = [
    { icon: Target, title: 'Register an asset', body: 'A host you are authorized to test, with the reference for that permission.', to: '/assets' },
    { icon: Radar, title: 'Run a scan', body: 'nmap, Nuclei, Nikto and OWASP ZAP - whichever this machine has - against it.', to: '/scans?new=1' },
    { icon: BrainCircuit, title: 'Understand and fix', body: 'NVIDIA NIM explains each finding and drafts a plan a person approves; a re-scan proves it.', to: '/analyst' },
  ];
  return (
    <Card className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 tech-grid opacity-40 [mask-image:radial-gradient(ellipse_at_80%_50%,black,transparent_70%)]" aria-hidden />
      <div className="relative grid gap-8 p-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-accent-soft">Awaiting first scan</p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Nothing has been scanned yet</h2>
          <p className="mt-3 max-w-lg text-[13.5px] leading-relaxed text-ink-muted">
            The command center fills in from your own scans. There is no sample data in a live workspace - every score, finding and plan you see
            here will come from a scanner or from NVIDIA NIM.
          </p>
          <Link to="/assets">
            <Button variant="primary" className="mt-6" icon={<ArrowRight className="h-4 w-4" />}>
              Register the first asset
            </Button>
          </Link>
        </div>
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <motion.li key={s.title} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.08 }}>
              <Link to={s.to} className="flex gap-4 rounded-xl border border-line bg-canvas/50 p-4 transition-colors hover:border-accent/30">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
                  <s.icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-mono text-[10px] text-ink-faint">STEP {i + 1}</p>
                  <p className="text-[13px] font-medium text-ink">{s.title}</p>
                  <p className="mt-0.5 text-xs text-ink-muted">{s.body}</p>
                </div>
              </Link>
            </motion.li>
          ))}
        </ol>
      </div>
    </Card>
  );
}

function ScoreChart({ scans }: { scans: Scan[] | undefined }): JSX.Element {
  const data = useMemo(
    () =>
      (scans ?? [])
        .filter((s) => isFinishedScan(s) && s.core_score !== null)
        .sort((a, b) => (a.started_at ?? '').localeCompare(b.started_at ?? ''))
        .map((s) => ({ label: formatDateTime(s.started_at), score: s.core_score as number, target: s.target })),
    [scans],
  );
  if (!scans) return <SkeletonRows rows={5} className="p-0" />;
  if (data.length === 0) return <EmptyState title="Awaiting scan" body="The trend appears after the first scan finishes." />;
  return <ScoreTrend data={data} />;
}

function FixFirst({ findings, loading, error, onRetry }: { findings: Finding[]; loading: boolean; error: unknown; onRetry: () => void }): JSX.Element {
  const top = useMemo(() => rank(findings).slice(0, 7), [findings]);
  return (
    <Card className="xl:col-span-2">
      <CardHeader
        title="Fix first"
        subtitle="Open findings ranked by remediation priority (CVSS + context)"
        actions={
          <Link to="/vulnerabilities?view=priority" className="text-xs text-accent hover:underline">
            Priority queue →
          </Link>
        }
      />
      {loading ? (
        <SkeletonRows rows={5} />
      ) : error ? (
        <ErrorState error={error} onRetry={onRetry} />
      ) : top.length === 0 ? (
        <EmptyState icon={<ShieldCheck className="h-5 w-5" />} title="Nothing open" body="No open findings in the latest scan of any target." />
      ) : (
        <ul className="divide-y divide-line">
          {top.map(({ finding, priority }, i) => (
            <motion.li key={finding.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Link to={`/vulnerabilities/${finding.id}`} className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-raised/50">
                <span className="w-5 text-right font-mono text-2xs text-ink-faint">{i + 1}</span>
                <TierBadge tier={priority.tier} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-ink">{finding.title}</p>
                  <p className="truncate font-mono text-[11px] text-ink-faint">
                    {finding.target}
                    {finding.port ? `:${finding.port}` : ''} · {finding.scanner ?? finding.sources.join(', ')}
                  </p>
                </div>
                <span className="hidden sm:inline">
                  <SeverityBadge severity={finding.severity} />
                </span>
                <div className="w-12 text-right">
                  <CvssChip score={finding.cvss_score} source={finding.cvss_source} aiScore={finding.ai_cvss_score} />
                </div>
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function RecentActivity(): JSX.Element {
  const activity = useActivity(10);
  return (
    <Card>
      <CardHeader
        title="Audit timeline"
        actions={
          <Link to="/activity" className="text-xs text-accent hover:underline">
            Everything →
          </Link>
        }
      />
      {activity.loading ? (
        <SkeletonRows rows={5} />
      ) : activity.error ? (
        <ErrorState error={activity.error} onRetry={activity.refresh} />
      ) : (activity.data ?? []).length === 0 ? (
        <EmptyState title="No activity yet" />
      ) : (
        <div className="px-3 py-2">
          <ActivityTimeline events={activity.data ?? []} dense />
        </div>
      )}
    </Card>
  );
}

function RiskByTarget({ findings }: { findings: Finding[] }): JSX.Element {
  const data = useMemo(() => {
    const byTarget = new Map<string, Record<Severity, number>>();
    for (const f of findings) {
      const key = f.target ?? 'unknown';
      const row = byTarget.get(key) ?? severityCounts([]);
      row[f.severity] += 1;
      byTarget.set(key, row);
    }
    const weight = (r: Record<Severity, number>): number => r.critical * 40 + r.high * 25 + r.medium * 10 + r.low * 4 + r.info + r.unclassified;
    return [...byTarget.entries()]
      .sort((a, b) => weight(b[1]) - weight(a[1]))
      .slice(0, 7)
      .map(([label, r]) => ({ label, ...r }));
  }, [findings]);

  return (
    <Card>
      <CardHeader title="Risk by target" subtitle="Open findings per host, by severity" />
      <div className={cn('p-4')}>
        {data.length === 0 ? <EmptyState title="No open findings" /> : <SeverityBars data={data} height={Math.max(160, data.length * 38)} />}
      </div>
    </Card>
  );
}
