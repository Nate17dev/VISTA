import { CoverageList } from './shared/CoverageList';
import { StageTrack } from '@/components/StageTrack';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CalendarClock, FileText, Plus, Radar, Search, Square, TriangleAlert } from 'lucide-react';
import { ActivityTimeline } from '@/components/ActivityTimeline';
import { CommandConsole } from '@/components/CommandConsole';
import { HudFrame } from '@/components/HudFrame';
import { ScanPipeline } from '@/components/ScanPipeline';
import { ScanRadar } from '@/components/ScanRadar';
import { SeverityStrip } from '@/components/SeverityStrip';
import { isActiveScan, useActivity, useFindings, useRemediations, useScanCoverage, useScanDelta, useScanFindings, useScanners, useScans } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { bytes, cn, duration, formatDateTime, scoreTone, SCANNER_LABEL, seconds, severityCounts, timeAgo } from '@/lib/format';
import { jobDetail, jobPercent, pipelineFor, scanPercent } from '@/lib/pipeline';
import { coverageLine, PRESET_KEYS, presetFrom } from '@/lib/coverage';
import { rank } from '@/lib/priority';
import { invalidate } from '@/lib/query';
import type { Scan, ScanDelta, ScanJob, ScanSchedule, ScanStatus } from '@/lib/types';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  CvssChip,
  Detail,
  EmptyState,
  ErrorState,
  HeaderChip,
  JobStatusBadge,
  PageHeader,
  ScannerBadge,
  ScanStatusBadge,
  Segmented,
  SeverityBadge,
  SkeletonRows,
  TierBadge,
  useToast,
  VerifyBadge,
} from '@/ui';
import { LaunchScan } from './scans/LaunchScan';
import { ScanningCenter } from './scans/ScanningView';
import { ScanSchedulesPanel } from './scans/Schedules';

export function ScansPage(): JSX.Element {
  const { scanId } = useParams();
  const [params, setParams] = useSearchParams();
  const launching = params.get('new') === '1';
  const view = params.get('view');
  const set = (patch: Record<string, string | null>): void => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null) next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };
  const scheduling = params.get('mode') === 'schedule';
  const setLaunching = (on: boolean, schedule = false): void =>
    set({ new: on ? '1' : null, asset: on ? params.get('asset') : null, mode: on && schedule ? 'schedule' : null, ...(on ? {} : Object.fromEntries(PRESET_KEYS.map((k) => [k, null]))) });
  const [editing, setEditing] = useState<ScanSchedule | null>(null);
  const preset = useMemo(() => presetFrom(params), [params]);

  return (
    <>
      {scanId ? (
        <ScanDetail scanId={scanId} />
      ) : view === 'history' ? (
        <ScanCenter onLaunch={() => setLaunching(true)} onSchedule={() => setLaunching(true, true)} onEdit={setEditing} onBack={() => set({ view: null })} />
      ) : (
        <ScanningCenter view={view === 'radar' ? 'radar' : 'chamber'} onView={(v) => set({ view: v === 'chamber' ? null : v })} onHistory={() => set({ view: 'history' })} onLaunch={() => setLaunching(true)} />
      )}
      <LaunchScan open={launching} onClose={() => setLaunching(false)} assetId={params.get('asset') ?? undefined} initialMode={scheduling ? 'schedule' : 'now'} preset={preset} />
      <LaunchScan open={editing !== null} onClose={() => setEditing(null)} editing={editing} />
    </>
  );
}

// ── list ─────────────────────────────────────────────────────────────
/** Scan history: every scan, newest first, with the live ones on top. */
function ScanCenter({ onLaunch, onSchedule, onEdit, onBack }: { onLaunch: () => void; onSchedule: () => void; onEdit: (s: ScanSchedule) => void; onBack: () => void }): JSX.Element {
  const { mode } = useSession();
  const scans = useScans();
  const active = useMemo(() => (scans.data ?? []).filter(isActiveScan), [scans.data]);
  return (
    <>
      <PageHeader
        title="Scanning"
        description="Scan history · every scan VISTA has run, with the live ones first"
        actions={
          <>
            <Button variant="secondary" icon={<CalendarClock className="h-4 w-4" />} onClick={onSchedule} disabled={mode !== 'live'} title={mode === 'live' ? undefined : 'Scheduling needs the VISTA backend'}>
              Schedule scan
            </Button>
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={onLaunch}>
              Launch scan
            </Button>
          </>
        }
        aside={
          <>
            <HeaderChip onClick={onBack}>Running {active.filter((s) => s.status === 'running').length}</HeaderChip>
            <HeaderChip onClick={onBack}>Queued {active.filter((s) => s.status === 'pending').length}</HeaderChip>
            <HeaderChip active>History</HeaderChip>
          </>
        }
      />
      <div className="space-y-5">
        <AnimatePresence initial={false}>
          {active.map((s) => (
            <motion.div key={s.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
              <LiveScan scan={s} />
            </motion.div>
          ))}
        </AnimatePresence>
        <ScanSchedulesPanel live={mode === 'live'} onNew={onSchedule} onEdit={onEdit} />
        <ScanHistory onLaunch={onLaunch} />
      </div>
    </>
  );
}

function useNow(active: boolean): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return now;
}

function LiveScan({ scan }: { scan: Scan }): JSX.Element {
  const findings = useFindings().data;
  const remediations = useRemediations().data;
  const scanners = useScanners().data?.scanners;
  const now = useNow(true);
  const percent = scanPercent(scan);
  return (
    <HudFrame designation="Live scan" className="relative overflow-hidden border-accent/25 shadow-glow">
      <div className="absolute inset-x-0 top-0 h-px overflow-hidden">
        <div className="h-full w-1/3 animate-scanline bg-gradient-to-r from-transparent via-accent to-transparent" />
      </div>
      <div className="flex flex-wrap items-center gap-4 px-5 py-4">
        <div className="relative flex h-10 w-10 items-center justify-center">
          <span className="absolute inset-0 animate-ping2 rounded-full bg-accent/25" />
          <Radar className="relative h-5 w-5 text-accent" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/scans/${scan.id}`} className="truncate font-mono text-sm font-semibold text-ink hover:text-accent-soft">
              {scan.requested_target}
            </Link>
            <ScanStatusBadge status={scan.status} />
          </div>
          <p className="mt-0.5 font-mono text-[11px] text-ink-faint">
            {scan.id.slice(0, 8)} · {duration(scan.started_at, null, now)} · by {scan.confirmed_by ?? 'operator'}
          </p>
        </div>
        {percent !== null && <span className="font-mono text-lg font-semibold text-accent-soft tabular">{percent}%</span>}
        <Link to={`/scans/${scan.id}`}>
          <Button size="sm">Details</Button>
        </Link>
      </div>
      {(scan.jobs ?? []).length > 0 && (
        <div className="border-t border-line p-4">
          <ScanRadar jobs={scan.jobs ?? []} findings={findings ?? []} scanners={scanners} />
        </div>
      )}
      <div className="border-t border-line p-4">
        <ScanPipeline stages={pipelineFor(scan, findings, remediations, scanners)} compact />
      </div>
    </HudFrame>
  );
}

const STATUS_FILTERS: { value: ScanStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'partial', label: 'Partial' },
  { value: 'running', label: 'Running' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
];

function ScanHistory({ onLaunch }: { onLaunch: () => void }): JSX.Element {
  const navigate = useNavigate();
  const scans = useScans();
  const [status, setStatus] = useState<ScanStatus | 'all'>('all');
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (scans.data ?? []).filter(
      (s) =>
        (status === 'all' || s.status === status || (status === 'running' && s.status === 'pending')) &&
        (!q || [s.target, s.requested_target, s.id, ...s.scanners].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [scans.data, status, query]);

  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
        <h2 className="mr-auto text-[13.5px] font-semibold">Scan history</h2>
        <label className="flex h-8 w-full items-center gap-2 rounded-lg border border-line-strong bg-canvas/60 px-2.5 focus-within:border-accent/50 sm:w-56">
          <Search className="h-3.5 w-3.5 text-ink-faint" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Target, scanner or id" aria-label="Filter scans" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-faint" />
        </label>
        <div className="max-w-full overflow-x-auto">
          <Segmented label="Status" value={status} onChange={setStatus} options={STATUS_FILTERS} />
        </div>
      </div>
      {scans.loading ? (
        <SkeletonRows rows={8} />
      ) : scans.error ? (
        <ErrorState error={scans.error} onRetry={scans.refresh} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Radar className="h-5 w-5" />}
          title={scans.data?.length ? 'No scans match' : 'Awaiting scan'}
          body={scans.data?.length ? undefined : 'Scans you launch are listed here with every scanner they ran.'}
          action={!scans.data?.length && <Button variant="primary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={onLaunch}>New scan</Button>}
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <caption className="sr-only">Scan history</caption>
            <thead>
              <tr className="border-b border-line text-2xs uppercase tracking-wider text-ink-faint">
                <th scope="col" className="px-5 py-2.5 font-semibold">Target</th>
                <th scope="col" className="px-2 py-2.5 font-semibold">Status</th>
                <th scope="col" className="px-2 py-2.5 font-semibold">Scanners</th>
                <th scope="col" className="px-2 py-2.5 font-semibold">Started</th>
                <th scope="col" className="px-2 py-2.5 font-semibold">Duration</th>
                <th scope="col" className="px-2 py-2.5 text-right font-semibold">Ports</th>
                <th scope="col" className="px-2 py-2.5 text-right font-semibold">Findings</th>
                <th scope="col" className="px-5 py-2.5 text-right font-semibold">Score</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => navigate(`/scans/${s.id}`)}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/scans/${s.id}`)}
                  tabIndex={0}
                  className="cursor-pointer border-b border-line transition-colors last:border-0 hover:bg-raised/40 focus-visible:bg-raised/40"
                >
                  <td className="max-w-[280px] px-5 py-3">
                    <p className="truncate font-mono text-ink">{s.requested_target}</p>
                    <p className="flex items-center gap-1.5 font-mono text-[10.5px] text-ink-faint">
                      {s.id.slice(0, 8)}
                      {s.schedule && (
                        <span className="inline-flex items-center gap-1 rounded border border-line px-1 font-sans text-[9.5px] text-ink-muted" title={s.schedule.name ? `Started by the schedule “${s.schedule.name}”` : 'Started by a schedule that was since removed'}>
                          <CalendarClock className="h-2.5 w-2.5" aria-hidden /> Scheduled
                        </span>
                      )}
                    </p>
                  </td>
                  <td className="px-2 py-3">
                    <ScanStatusBadge status={s.status} />
                  </td>
                  <td className="px-2 py-3">
                    <span className="flex flex-wrap gap-1">{s.scanners.length ? s.scanners.map((n) => <ScannerBadge key={n} scanner={n} />) : <span className="text-xs text-ink-faint">—</span>}</span>
                  </td>
                  <td className="px-2 py-3 text-ink-muted" title={formatDateTime(s.started_at)}>
                    {timeAgo(s.started_at)}
                  </td>
                  <td className="px-2 py-3 text-ink-muted tabular">{s.duration_seconds !== null ? seconds(Math.round(s.duration_seconds)) : duration(s.started_at, s.finished_at)}</td>
                  <td className="px-2 py-3 text-right text-ink-muted tabular">{s.open_ports}</td>
                  <td className="px-2 py-3 text-right text-ink tabular">{s.finding_count}</td>
                  <td className="px-5 py-3 text-right">
                    <Score value={s.core_score} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

function Score({ value }: { value: number | null }): JSX.Element {
  const tone = scoreTone(value);
  return (
    <span className={cn('font-mono text-[13px] font-semibold tabular', tone === 'ok' ? 'text-ok' : tone === 'warn' ? 'text-warn' : tone === 'bad' ? 'text-bad' : 'text-ink-faint')}>
      {value === null ? '—' : Math.round(value)}
    </span>
  );
}

/** "Since last scan" — new / fixed / still-present versus the previous scan of
 *  the same asset. Something no stateless scanner wrapper can show. */
/** What this scan did not look at, so its findings are read for what they are. */
function ScanCoverageCard({ scanId }: { scanId: string }): JSX.Element | null {
  const { data } = useScanCoverage(scanId);
  if (!data?.areas || !data.counts) return null;
  const open = data.areas.filter((a) => a.state !== 'checked');
  return (
    <Card>
      <CardHeader
        title="Not checked by this scan"
        subtitle={coverageLine(data.counts)}
        actions={
          <Link to="/blind-spots" className="text-xs text-accent hover:underline">
            All blind spots
          </Link>
        }
      />
      <CoverageList areas={open} empty={<EmptyState title="Nothing left out" body="This scan covered every area VISTA can check." />} />
    </Card>
  );
}

function ScanDeltaCard({ scanId }: { scanId: string }): JSX.Element | null {
  const delta = useScanDelta(scanId);
  const d: ScanDelta | undefined = delta.data ?? undefined;
  if (delta.loading || !d) return null;
  if (d.baseline) {
    return (
      <Card className="p-5">
        <h3 className="label mb-2">Since last scan</h3>
        <p className="text-xs text-ink-faint">First scan of this asset — nothing to compare yet. The next scan will show what is new, fixed or still present.</p>
      </Card>
    );
  }
  const { new: added, fixed, unchanged } = d.counts;
  return (
    <Card className="p-5">
      <h3 className="label mb-3">Since last scan</h3>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-bad/30 bg-bad/10 py-2">
          <div className="font-mono text-lg font-semibold text-bad tabular">+{added}</div>
          <div className="text-2xs text-ink-faint">new</div>
        </div>
        <div className="rounded-lg border border-ok/30 bg-ok/10 py-2">
          <div className="font-mono text-lg font-semibold text-ok tabular">{fixed}</div>
          <div className="text-2xs text-ink-faint">fixed</div>
        </div>
        <div className="rounded-lg border border-line bg-panel py-2">
          <div className="font-mono text-lg font-semibold text-ink tabular">{unchanged}</div>
          <div className="text-2xs text-ink-faint">unchanged</div>
        </div>
      </div>
      {added > 0 && (
        <ul className="mt-3 space-y-1.5">
          {d.new.slice(0, 4).map((f) => (
            <li key={f.id} className="flex items-center gap-2 text-xs">
              <SeverityBadge severity={f.severity} />
              <span className="truncate text-ink">{f.title}</span>
            </li>
          ))}
          {added > 4 && <li className="text-2xs text-ink-faint">+{added - 4} more new</li>}
        </ul>
      )}
    </Card>
  );
}

// ── detail ───────────────────────────────────────────────────────────
function ScanDetail({ scanId }: { scanId: string }): JSX.Element {
  const navigate = useNavigate();
  const toast = useToast();
  const scans = useScans();
  const scan = scans.data?.find((s) => s.id === scanId);
  const findings = useScanFindings(scanId);
  const all = useFindings().data;
  const remediations = useRemediations().data;
  const scanners = useScanners().data?.scanners;
  const activity = useActivity(500, 'scan');
  const [cancelling, setCancelling] = useState(false);
  const [pending, setPending] = useState(false);
  const now = useNow(Boolean(scan && isActiveScan(scan)));

  // Refresh this scan's findings while it is running: they arrive in batches.
  const running = Boolean(scan && isActiveScan(scan));
  const refreshFindings = findings.refresh;
  useEffect(() => {
    if (!running) {
      void refreshFindings();
      return;
    }
    const t = window.setInterval(() => void refreshFindings(), 4000);
    return () => window.clearInterval(t);
  }, [running, refreshFindings]);

  const ranked = useMemo(() => rank(findings.data ?? []), [findings.data]);
  const counts = useMemo(() => severityCounts((findings.data ?? []).filter((f) => f.verify_status !== 'FIXED')), [findings.data]);
  const events = useMemo(() => (activity.data ?? []).filter((e) => e.ref_id === scanId).slice().reverse(), [activity.data, scanId]);

  const cancel = async (): Promise<void> => {
    setPending(true);
    try {
      await api.cancelScan(scanId);
      toast.info('Scan cancelled', 'Every running scanner was stopped.');
      setCancelling(false);
      await invalidate('/api/scans', '/api/activity');
    } catch (err) {
      toast.error('Could not cancel the scan', errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <button onClick={() => navigate('/scans')} className="mb-4 flex items-center gap-1.5 text-xs text-ink-faint hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Scan Center
      </button>
      {scans.loading ? (
        <SkeletonRows rows={6} />
      ) : scans.error ? (
        <Card>
          <ErrorState error={scans.error} onRetry={scans.refresh} />
        </Card>
      ) : !scan ? (
        <Card>
          <EmptyState title="Scan not found" body="It may have been removed." />
        </Card>
      ) : (
        <>
          <PageHeader
            eyebrow={`Scan · ${scan.id.slice(0, 8)}`}
            title={<span className="break-all font-mono text-[20px]">{scan.requested_target}</span>}
            description={`Started ${formatDateTime(scan.started_at)} by ${scan.confirmed_by ?? 'operator'}${scan.environment ? ` · ${scan.environment}` : ''}`}
            icon={<Radar className="h-5 w-5" />}
            actions={
              <>
                {isActiveScan(scan) && (
                  <Button variant="danger" icon={<Square className="h-3.5 w-3.5" />} onClick={() => setCancelling(true)}>
                    Cancel scan
                  </Button>
                )}
                {!isActiveScan(scan) && (
                  <Link to={`/reports?scan=${scan.id}`}>
                    <Button icon={<FileText className="h-4 w-4" />}>Report</Button>
                  </Link>
                )}
              </>
            }
          />

          <div className="space-y-5">
            <StageTrack stages={pipelineFor(scan, all, remediations, scanners)} label="Scan pipeline" />

            <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
              <div className="space-y-5">
                <Card className="p-5">
                  <dl className="divide-y divide-line">
                    <Detail label="Status">
                      <ScanStatusBadge status={scan.status} />
                    </Detail>
                    <Detail label="Score">
                      <Score value={scan.core_score} />
                    </Detail>
                    <Detail label="Duration">{isActiveScan(scan) ? duration(scan.started_at, null, now) : scan.duration_seconds !== null ? seconds(Math.round(scan.duration_seconds)) : '—'}</Detail>
                    <Detail label="Open ports">{scan.open_ports}</Detail>
                    <Detail label="Findings">{scan.finding_count}</Detail>
                    <Detail label="Host">
                      <span className="font-mono text-xs">{scan.target}</span>
                    </Detail>
                    <Detail label="Finished">{formatDateTime(scan.finished_at)}</Detail>
                  </dl>
                  {scan.error && (
                    <p className="mt-3 flex gap-2 rounded-lg border border-bad/30 bg-bad/10 p-3 font-mono text-2xs leading-relaxed text-bad">
                      <TriangleAlert className="mt-px h-3.5 w-3.5 shrink-0" />
                      {scan.error}
                    </p>
                  )}
                </Card>
                <Card className="p-5">
                  <h3 className="label mb-3">Open by severity</h3>
                  <SeverityStrip counts={counts} height={8} />
                  <ul className="mt-3 grid grid-cols-2 gap-1.5 text-xs">
                    {(Object.keys(counts) as (keyof typeof counts)[])
                      .filter((s) => counts[s] > 0)
                      .map((s) => (
                        <li key={s} className="flex items-center justify-between">
                          <SeverityBadge severity={s} />
                          <span className="font-mono text-ink tabular">{counts[s]}</span>
                        </li>
                      ))}
                  </ul>
                  {Object.values(counts).every((n) => n === 0) && <p className="mt-2 text-xs text-ink-faint">Nothing open.</p>}
                </Card>
                {!isActiveScan(scan) && <ScanDeltaCard scanId={scan.id} />}
              </div>

              <div className="min-w-0 space-y-5">
                <HudFrame designation="Engines">
                  <CardHeader title="Scanner jobs" subtitle="One process per scanner - each with its own status, output and errors" />
                  {(scan.jobs ?? []).length > 0 && (
                    <div className="border-b border-line px-5 py-4">
                      <ScanRadar jobs={scan.jobs ?? []} findings={all ?? []} scanners={scanners} />
                    </div>
                  )}
                  {(scan.jobs ?? []).length === 0 ? (
                    <EmptyState title="No scanner jobs" body="This scan was recorded before per-scanner jobs existed." />
                  ) : (
                    <ul className="divide-y divide-line">
                      {(scan.jobs ?? []).map((j) => (
                        <JobRow key={j.id} job={j} now={now} />
                      ))}
                    </ul>
                  )}
                </HudFrame>

                <Card>
                  <CardHeader title="Findings" subtitle="Normalized from every scanner, ranked by remediation priority" />
                  {findings.loading ? (
                    <SkeletonRows rows={6} />
                  ) : findings.error ? (
                    <ErrorState error={findings.error} onRetry={findings.refresh} />
                  ) : ranked.length === 0 ? (
                    <EmptyState title={isActiveScan(scan) ? 'Awaiting findings' : 'No findings'} body={isActiveScan(scan) ? 'Findings appear here as each scanner reports them.' : 'The scanners that ran reported nothing.'} />
                  ) : (
                    <ul className="divide-y divide-line">
                      {ranked.map(({ finding: f, priority }) => (
                        <li key={f.id}>
                          <Link to={`/vulnerabilities/${f.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors hover:bg-raised/40">
                            <TierBadge tier={priority.tier} />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[13px] font-medium text-ink">{f.title}</p>
                              <p className="truncate font-mono text-[11px] text-ink-faint">
                                {f.port ? `:${f.port} · ` : ''}
                                {f.scanner ?? f.sources.join(', ')}
                                {f.cve_ids[0] ? ` · ${f.cve_ids[0]}` : ''}
                              </p>
                            </div>
                            <VerifyBadge status={f.verify_status} />
                            <SeverityBadge severity={f.severity} />
                            <div className="w-10 text-right">
                              <CvssChip score={f.cvss_score} source={f.cvss_source} aiScore={f.ai_cvss_score} />
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>

                {!isActiveScan(scan) && <ScanCoverageCard scanId={scan.id} />}

                <Card>
                  <CardHeader title="Scan timeline" subtitle="From the audit log" />
                  <div className="px-3 py-2">
                    {activity.loading ? <SkeletonRows rows={4} /> : events.length ? <ActivityTimeline events={events} /> : <EmptyState title="No events recorded" />}
                  </div>
                </Card>
              </div>
            </div>
          </div>

          <ConfirmDialog
            open={cancelling}
            onClose={() => setCancelling(false)}
            onConfirm={() => void cancel()}
            loading={pending}
            tone="danger"
            title="Cancel this scan?"
            confirmLabel="Cancel scan"
            body={`Every scanner still running against ${scan.requested_target} is stopped. Findings already recorded are kept.`}
          />
        </>
      )}
    </>
  );
}

function JobRow({ job, now }: { job: ScanJob; now: number }): JSX.Element {
  const toast = useToast();
  const { mode } = useSession();
  const [open, setOpen] = useState(job.status === 'failed' || job.status === 'timed_out');
  const [pending, setPending] = useState(false);
  const percent = jobPercent(job);
  const active = job.status === 'running' || job.status === 'initializing' || job.status === 'queued';
  const { zap_log: zapLog, ...notes } = job.parse_notes ?? {};
  const config = Object.entries(job.config ?? {}).filter(([, v]) => v !== null && v !== '' && !(Array.isArray(v) && v.length === 0));

  const cancel = async (): Promise<void> => {
    setPending(true);
    try {
      await api.cancelJob(job.id);
      toast.info(`${SCANNER_LABEL[job.scanner]} cancelled`);
      await invalidate('/api/scans', '/api/activity');
    } catch (err) {
      toast.error('Could not cancel', errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <li className="px-5 py-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="w-24 text-[13px] font-semibold text-ink">{SCANNER_LABEL[job.scanner]}</span>
        <JobStatusBadge status={job.status} />
        {job.scanner_version && <span className="font-mono text-2xs text-ink-faint">v{job.scanner_version}</span>}
        <span className="min-w-0 flex-1 truncate text-xs text-ink-muted">{jobDetail(job)}</span>
        <span className="font-mono text-xs text-ink-faint tabular">{job.started_at ? (active ? duration(job.started_at, null, now) : duration(job.started_at, job.finished_at)) : '—'}</span>
        {active && mode === 'live' && (
          <Button size="sm" variant="ghost" loading={pending} onClick={() => void cancel()}>
            Cancel
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? 'Hide' : 'Details'}
        </Button>
      </div>
      {active && (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-elevated" role="progressbar" aria-valuenow={percent ?? undefined} aria-valuemin={0} aria-valuemax={100} aria-label={`${job.scanner} progress`}>
          {percent !== null ? (
            <motion.div className="h-full bg-accent" animate={{ width: `${percent}%` }} transition={{ duration: 0.5 }} />
          ) : (
            <div className="h-full w-1/3 animate-scanline bg-gradient-to-r from-transparent via-accent to-transparent" />
          )}
        </div>
      )}
      {job.warning && <p className="mt-2 flex gap-2 text-xs text-warn"><TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />{job.warning}</p>}
      {open && (
        <div className="mt-3 space-y-3">
          <dl className="grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2">
            <Row k="Target" v={<span className="break-all font-mono">{job.target}</span>} />
            <Row k="Findings" v={job.findings_count} />
            <Row k="Exit code" v={job.exit_code ?? '—'} />
            <Row k="Parser" v={job.parser ?? '—'} />
            <Row k="Output" v={`${bytes(job.output_bytes)}${job.output_truncated ? ' (truncated)' : ''}`} />
            <Row k="Requested by" v={job.requested_by ?? '—'} />
            {config.map(([k, v]) => (
              <Row key={k} k={k.replace(/_/g, ' ')} v={<span className="font-mono">{Array.isArray(v) ? v.join(', ') : String(v)}</span>} />
            ))}
          </dl>
          {job.error && <p className="rounded-lg border border-bad/30 bg-bad/10 p-3 font-mono text-2xs leading-relaxed text-bad">{job.error}</p>}
          {Object.keys(notes).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(notes).map(([k, v]) => (
                <Badge key={k} tone={/error|truncated|failed/.test(k) ? 'warn' : 'neutral'} title={typeof v === 'string' ? v : JSON.stringify(v)}>
                  {k.replace(/_/g, ' ')}: {typeof v === 'object' ? JSON.stringify(v).slice(0, 60) : String(v)}
                </Badge>
              ))}
            </div>
          )}
          {typeof zapLog === 'string' && zapLog && (
            <CommandConsole title="zap · log" lines={zapLog.split(/\r?\n/)} empty="" height={220} />
          )}
          <CommandConsole
            title={`${job.scanner} · stderr`}
            lines={(job.stderr_tail ?? '').split(/\r?\n/).filter(Boolean)}
            empty={active ? 'Output is recorded when the scanner finishes.' : 'The scanner wrote nothing to stderr.'}
            height={180}
          />
        </div>
      )}
    </li>
  );
}

const Row = ({ k, v }: { k: string; v: React.ReactNode }): JSX.Element => (
  <div className="flex justify-between gap-4 border-b border-line py-1">
    <dt className="capitalize text-ink-faint">{k}</dt>
    <dd className="min-w-0 text-right text-ink-muted">{v}</dd>
  </div>
);
