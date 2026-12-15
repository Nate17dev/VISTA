import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, Check, Play } from 'lucide-react';
import { DemoNote } from '@/components/DemoNote';
import { RingGauge } from '@/components/RingGauge';
import { ENGINE_TONE, findingTag, ScanChamber, worstSeverity, type EngineModel } from '@/components/ScanChamber';
import { RadarScope } from '@/components/ScanRadar';
import { useFindings, useRemediations, useScanners, useScans, useScanSchedules } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage, paths } from '@/lib/api';
import { cn, formatClock, SCANNER_LABEL, SEVERITY_HEX, SEVERITY_LABEL } from '@/lib/format';
import { currentStep, jobDetail, jobPercent, jobState, pipelineSteps, SCANNER_ORDER, type Step } from '@/lib/pipeline';
import { invalidate, useQuery } from '@/lib/query';
import type { Finding, OpsToolStatus, Scan, ScanJob, ScannerInfo, Severity } from '@/lib/types';
import { Button, ConfirmDialog, EmptyState, HeaderChip, PageHeader, SkeletonRows, useToast } from '@/ui';

/* ────────────────────────────────────────────────────────────────────
 * Scanning (design/references 08 Scan chamber, 09 Radar). Everything shown
 * is a job or finding record: engine progress is the job's own reported
 * percent, the log is assembled from job start/finish times and each
 * finding's detection time, the nine steps come from lib/pipeline.ts.
 * Nothing moves on a timer except the elapsed clock.
 * ──────────────────────────────────────────────────────────────────── */

export type ScanView = 'chamber' | 'radar';

const OPS_NOTE: Record<string, string> = {
  ready: 'available · not part of scans',
  degraded: 'degraded',
  failed: 'health check failed',
  configuration_required: 'needs configuration',
  not_installed: 'not installed',
  unavailable: 'unavailable',
  not_tested: 'not checked yet',
  running: 'checking',
};

/** The run's engines: the four scanners across every running scan, then YARA and ClamAV from their own health checks. */
export function runEngines(running: Scan[], findings: Finding[], scanners: ScannerInfo[] | undefined, ops: OpsToolStatus[] | undefined): EngineModel[] {
  const engines: EngineModel[] = SCANNER_ORDER.map((scanner) => {
    const jobs = running.flatMap((s) => s.jobs ?? []).filter((j) => j.scanner === scanner);
    const info = scanners?.find((s) => s.name === scanner);
    const ids = new Set(jobs.map((j) => j.id));
    const own = findings.filter((f) => f.job_id && ids.has(f.job_id));
    if (!jobs.length) {
      return { scanner, label: SCANNER_LABEL[scanner], job: null, state: info && !info.available ? 'unavailable' : 'not_run', percent: null, findings: [], version: info?.version ?? null };
    }
    const states = jobs.map((j) => jobState(j.status));
    const state: EngineModel['state'] = states.some((s) => s === 'active')
      ? 'running'
      : states.every((s) => s === 'done')
        ? 'done'
        : states.every((s) => s === 'waiting')
          ? 'queued'
          : states.some((s) => s === 'failed')
            ? 'failed'
            : 'cancelled';
    const reported = jobs.map(jobPercent).filter((p): p is number => p !== null);
    const percent = state === 'done' ? 100 : reported.length ? Math.round(reported.reduce((a, b) => a + b, 0) / reported.length) : null;
    return { scanner, label: SCANNER_LABEL[scanner], job: jobs[0], state, percent, findings: own, version: jobs[0].scanner_version ?? info?.version ?? null };
  });
  for (const tool of ['yara', 'clamav'] as const) {
    const status = ops?.find((t) => t.name === tool);
    engines.push({
      scanner: tool,
      label: tool === 'yara' ? 'YARA' : 'ClamAV',
      job: null,
      state: status?.state === 'ready' ? 'not_run' : 'unavailable',
      percent: null,
      findings: [],
      version: status?.version ?? null,
      note: status ? OPS_NOTE[status.state] ?? status.state : 'no status',
    });
  }
  return engines;
}

function useNow(): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

const mmss = (ms: number): string => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

interface LogLine {
  t: string;
  scanner: string;
  text: string;
  severity?: Severity;
}

function logLines(running: Scan[], findings: Finding[]): LogLine[] {
  const lines: LogLine[] = [];
  for (const s of running) {
    for (const j of s.jobs ?? []) {
      if (j.started_at) lines.push({ t: j.started_at, scanner: j.scanner, text: `started → ${s.target}` });
      if (j.finished_at) lines.push({ t: j.finished_at, scanner: j.scanner, text: `${j.status === 'completed' ? 'completed' : j.status} ${s.target} · ${j.findings_count} finding${j.findings_count === 1 ? '' : 's'}` });
    }
    for (const f of findings.filter((x) => x.scan_id === s.id)) {
      lines.push({ t: f.detected_at ?? '', scanner: f.scanner ?? f.sources[0] ?? 'scanner', severity: f.severity, text: `${findingTag(f)} → ${f.ip ?? f.target}${f.port ? `:${f.port}` : ''}` });
    }
  }
  return lines.filter((l) => l.t).sort((a, b) => a.t.localeCompare(b.t));
}

export function ScanningCenter({ view, onView, onHistory, onLaunch }: { view: ScanView; onView: (v: ScanView) => void; onHistory: () => void; onLaunch: () => void }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const scans = useScans();
  const findings = useFindings();
  const remediations = useRemediations();
  const scanners = useScanners();
  const ops = useQuery(paths.opsStatus, api.opsStatus, { poll: 60_000 });
  const now = useNow();
  const [stopping, setStopping] = useState(false);
  const [pending, setPending] = useState(false);

  const running = useMemo(() => (scans.data ?? []).filter((s) => s.status === 'running').sort((a, b) => a.target.localeCompare(b.target) * -1), [scans.data]);
  const queued = useMemo(() => (scans.data ?? []).filter((s) => s.status === 'pending'), [scans.data]);
  const all = findings.data ?? [];
  const engines = useMemo(() => runEngines(running, all, scanners.data?.scanners, ops.data?.tools), [running, all, scanners.data, ops.data]);
  const steps = useMemo(() => pipelineSteps(running, all, remediations.data), [running, all, remediations.data]);
  const stage = currentStep(steps);
  const started = running.map((s) => s.started_at).filter(Boolean).sort()[0] ?? null;
  const runFindings = all.filter((f) => running.some((s) => s.id === f.scan_id));
  const ids = running.map((s) => s.id).join(', ');
  const targets = running.map((s) => s.target).join(', ');

  const stopAll = async (): Promise<void> => {
    setPending(true);
    try {
      await Promise.all([...running, ...queued].map((s) => api.cancelScan(s.id)));
      toast.info('Stop requested', `${running.length + queued.length} scans`);
      setStopping(false);
      await invalidate('/api/scans', '/api/activity');
    } catch (err) {
      toast.error('Could not stop every scan', errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  const header = (
    <PageHeader
      title="Scanning"
      description={
        running.length
          ? `${ids} · ${targets} · ${view === 'radar' ? 'every ring, blip and stage reflects job state, not a timer' : 'lanes, beams and pillars reflect job state, not a timer'}`
          : 'No scan is running · launch one against an authorized asset'
      }
      actions={
        <>
          <Button disabled title="Pausing a scan is not supported by the scanners VISTA runs; stop it instead">
            Pause
          </Button>
          <Button disabled={!running.length && !queued.length} onClick={() => setStopping(true)}>
            Stop all
          </Button>
          <Button variant="primary" icon={<Play className="h-3 w-3 fill-current" />} onClick={onLaunch}>
            Launch scan
          </Button>
        </>
      }
      aside={
        <>
          <HeaderChip active>Running {running.length}</HeaderChip>
          <HeaderChip>Queued {queued.length}</HeaderChip>
          <HeaderChip onClick={onHistory}>History</HeaderChip>
          <ScheduledChip onClick={onHistory} />
        </>
      }
    />
  );

  const status = (
    <div className="flex items-center gap-[10px]">
      <span className={cn('inline-flex items-center gap-[5px] rounded-[3px] border px-[6px] text-[9px] font-medium uppercase leading-[16px]', running.length ? 'border-accent/50 bg-accent/10 text-accent' : 'border-line-strong text-ink-muted')}>
        <span className={cn('h-[5px] w-[5px] rounded-full', running.length ? 'bg-accent' : 'bg-ink-faint')} aria-hidden />
        {running.length ? 'Running' : 'Idle'}
      </span>
      {running.length > 0 && (
        <>
          <span className="text-[12px] font-semibold text-ink">
            {view === 'radar' ? `Pipeline · stage ${stage} of 9` : `Stage ${stage} of 9 · ${steps[stage - 1]?.label ?? ''}`}
          </span>
          <span className="font-mono text-[9.5px] text-ink-muted">
            started {started ? formatClock(started).slice(0, 5) : '--:--'} · elapsed {started ? mmss(now - new Date(started).getTime()) : '--:--'}
          </span>
        </>
      )}
    </div>
  );

  const loading = scans.loading && !scans.data;
  const viewChips = (
    <div className="flex gap-[6px]" role="group" aria-label="Scanning views">
      <HeaderChip active={view === 'chamber'} onClick={() => onView('chamber')}>
        Chamber
      </HeaderChip>
      <HeaderChip active={view === 'radar'} onClick={() => onView('radar')}>
        Radar
      </HeaderChip>
    </div>
  );

  const empty = <EmptyState title="No scan is running" body="Launch a scan against an authorized asset; its engines, findings and pipeline appear here as the scanners report them." action={<Button variant="primary" onClick={onLaunch}>Launch scan</Button>} />;

  return (
    <>
      {header}
      {view === 'chamber' ? (
        <>
          <section className="card starfield relative flex h-[456px] flex-col overflow-hidden px-[17px] pb-[11px] pt-[12px]" aria-label="Scan chamber">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="panel-title">Scan chamber</h2>
                <p className="panel-sub mt-[3px]">One lane per engine · beam head = reported progress · pillars = findings</p>
              </div>
              <div className="flex items-center gap-[14px]">
                {status}
                {viewChips}
              </div>
            </div>
            <div className="relative min-h-0 flex-1">
              {loading ? <SkeletonRows rows={6} /> : running.length ? <ScanChamber engines={engines} targets={running.map((s) => ({ scan: s, findings: all.filter((f) => f.scan_id === s.id) }))} focusId={running[0]?.id ?? null} onFocus={() => undefined} /> : empty}
            </div>
            <Legend />
          </section>
          <StepStrip steps={running.length ? steps : []} />
          <div className="mt-5 grid gap-5 xl:grid-cols-[412px_minmax(0,1fr)_412px]">
            <EnginesPanel engines={engines} />
            <LogPanel running={running} findings={all} className="h-[294px]" />
            <TargetsPanel running={running} queued={queued} findings={runFindings} />
          </div>
        </>
      ) : (
        <>
          <section className="card relative grid h-[465px] gap-[20px] overflow-hidden px-[17px] pb-[11px] pt-[12px] xl:grid-cols-[490px_minmax(0,1fr)]" aria-label="Scan radar">
            <div className="flex flex-col items-center">
              {running.length ? (
                <RadarScope engines={engines} ports={running.reduce((n, s) => n + s.open_ports, 0)} targets={running.map((s) => `${s.target}${ipOf(s, all) ? ` · ${ipOf(s, all)}` : ''}`)} />
              ) : (
                empty
              )}
              <p className="mt-auto self-start whitespace-nowrap font-mono text-[8.5px] text-ink-faint">rings = engines · blips = findings (severity colors) · dots = open ports · dashed = unavailable</p>
            </div>
            <div className="min-w-0">
              <div className="flex items-center justify-between">
                {status}
                {viewChips}
              </div>
              <Stepper steps={running.length ? steps : []} />
              <div className="mt-[14px] grid grid-cols-2 gap-[10px]">
                {engines.map((e) => (
                  <EngineCard key={e.scanner} e={e} />
                ))}
                {running.map((s) => (
                  <TargetCard key={s.id} scan={s} findings={all.filter((f) => f.scan_id === s.id)} ip={ipOf(s, all)} />
                ))}
              </div>
              <div className="mt-[8px] flex justify-end">
                <DemoNote />
              </div>
            </div>
          </section>
          <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_367px]">
            <LogPanel running={running} findings={all} className="h-[356px]" />
            <TargetsPanel running={[]} queued={queued} findings={runFindings} title="Queue" />
          </div>
        </>
      )}
      <ConfirmDialog
        open={stopping}
        onClose={() => setStopping(false)}
        onConfirm={() => void stopAll()}
        loading={pending}
        tone="danger"
        title={`Stop ${running.length + queued.length} scans?`}
        confirmLabel="Stop all"
        body={`Running scanners are cancelled and queued scans are dropped. Findings already reported are kept.${operator ? '' : ''}`}
      />
    </>
  );
}

const ipOf = (s: Scan, findings: Finding[]): string | null => findings.find((f) => f.scan_id === s.id && f.ip)?.ip ?? null;

function Legend(): JSX.Element {
  return (
    <div className="flex items-center gap-[14px] text-[10px] text-ink-muted">
      {[
        ['rgb(var(--c-ok))', 'Completed'],
        ['rgb(var(--c-accent))', 'Running'],
        ['rgb(var(--c-line-solid))', 'Unavailable · no beam'],
        [SEVERITY_HEX.critical, 'Critical'],
        [SEVERITY_HEX.high, 'High'],
        [SEVERITY_HEX.medium, 'Medium'],
      ].map(([c, l]) => (
        <span key={l} className="flex items-center gap-[6px]">
          <span className="h-[5px] w-[5px] rounded-full" style={{ background: c }} aria-hidden />
          {l}
        </span>
      ))}
      <DemoNote className="ml-auto" />
    </div>
  );
}

function StepDot({ step, n }: { step: Step; n: number }): JSX.Element {
  const done = step.state === 'done';
  const active = step.state === 'active' || step.state === 'partial';
  return (
    <span
      className={cn(
        'flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border text-[9px]',
        done ? 'border-ok/70 text-ok' : active ? 'border-accent bg-accent/10 text-accent shadow-[0_0_10px_rgb(var(--c-accent)/0.35)]' : step.state === 'failed' ? 'border-bad text-bad' : 'border-line-strong text-ink-faint',
      )}
    >
      {done ? <Check className="h-[11px] w-[11px]" /> : step.state === 'skipped' || step.state === 'unavailable' ? <Ban className="h-[10px] w-[10px]" /> : n}
    </span>
  );
}

const NINE = ['Recon', 'Scan', 'Normalize', 'AI analysis', 'CVSS', 'Prioritize', 'Remediate', 'Verify', 'Report'];

/** The nine-step strip under the chamber. */
function StepStrip({ steps }: { steps: Step[] }): JSX.Element {
  const list: Step[] = steps.length ? steps : NINE.map((label) => ({ id: 'recon', label, detail: '', state: 'waiting' }) as Step);
  return (
    <section className="card mt-5 flex h-[58px] items-center px-[17px]" aria-label="Pipeline">
      <ol className="flex w-full items-center">
        {list.map((s, i) => {
          const active = s.state === 'active';
          return (
            <li key={`${s.label}-${i}`} className={cn('flex min-w-0 items-center', i < list.length - 1 && 'flex-1')} title={s.detail}>
              <span className="flex shrink-0 items-center gap-[8px]">
                <StepDot step={s} n={i + 1} />
                <span className="leading-[12px]">
                  <span className={cn('block text-[10.5px]', s.state === 'done' || active ? 'text-ink' : 'text-ink-muted')}>{s.label}</span>
                  {active && <span className="block max-w-[90px] font-mono text-[8px] leading-[10px] text-accent">{s.detail}</span>}
                </span>
              </span>
              {i < list.length - 1 && <span className={cn('mx-[14px] h-px flex-1', s.state === 'done' ? 'bg-ok/50' : active ? 'bg-accent/50' : 'bg-line-strong')} aria-hidden />}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The compact stepper on the radar view. */
function Stepper({ steps }: { steps: Step[] }): JSX.Element {
  const list = steps.length ? steps : NINE.map((label) => ({ id: 'recon', label, detail: '', state: 'waiting' }) as Step);
  return (
    <ol className="mt-[14px] flex items-start">
      {list.map((s, i) => (
        <li key={`${s.label}-${i}`} className="flex flex-1 flex-col items-center" title={s.detail}>
          <span className="flex w-full items-center">
            <span className={cn('h-px flex-1', i === 0 ? 'opacity-0' : list[i - 1].state === 'done' ? 'bg-ok/50' : 'bg-line-strong')} />
            <StepDot step={s} n={i + 1} />
            <span className={cn('h-px flex-1', i === list.length - 1 ? 'opacity-0' : s.state === 'done' ? 'bg-ok/50' : 'bg-line-strong')} />
          </span>
          <span className={cn('mt-[6px] text-[9px]', s.state === 'done' || s.state === 'active' ? 'text-ink' : 'text-ink-faint')}>{s.label}</span>
        </li>
      ))}
    </ol>
  );
}

function engineDetail(e: EngineModel): string {
  if (e.note) return e.note;
  if (!e.job) return e.state === 'unavailable' ? 'not available on this machine' : 'idle · not in a running scan';
  return jobDetail(e.job as ScanJob);
}

function EnginesPanel({ engines }: { engines: EngineModel[] }): JSX.Element {
  return (
    <section className="card h-[294px] px-5 pt-[12px]" aria-label="Engines">
      <h2 className="text-[11.5px] font-medium text-ink">Engines</h2>
      <ul className="mt-[12px] space-y-[5px]">
        {engines.map((e) => {
          const off = e.state === 'unavailable' || e.state === 'not_run';
          const color = ENGINE_TONE[e.state];
          return (
            <li key={e.scanner} className="grid h-[18px] grid-cols-[78px_106px_44px_minmax(0,1fr)] items-center gap-x-[2px] text-[10.5px]">
              <span className={cn('font-medium', off ? 'text-ink-faint' : 'text-ink')}>{e.label}</span>
              <span className={cn('h-[5px] overflow-hidden rounded-full', off ? 'border border-dashed border-line-strong' : 'bg-elevated')}>
                {!off && <span className="block h-full rounded-full" style={{ width: `${e.percent ?? 0}%`, background: color }} />}
              </span>
              <span className="pl-[8px] font-mono text-[9.5px]" style={{ color: off ? 'rgb(var(--c-ink-faint))' : color }}>
                {off ? '—' : e.percent === null ? '…' : `${e.percent}%`}
              </span>
              <span className="truncate pl-[6px] text-[9.5px] text-ink-muted">{engineDetail(e)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function EngineCard({ e }: { e: EngineModel }): JSX.Element {
  const off = e.state === 'unavailable' || e.state === 'not_run';
  const color = e.state === 'done' ? 'rgb(var(--c-ok))' : 'rgb(var(--c-accent))';
  return (
    <div className="flex h-[64px] items-center gap-[10px] rounded-[6px] border border-line-strong bg-canvas/30 px-[11px]">
      {off ? (
        <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full border border-dashed border-line-strong text-ink-faint">
          <Ban className="h-[14px] w-[14px]" />
        </span>
      ) : (
        <RingGauge fraction={e.percent === null ? null : e.percent / 100} value={e.percent === null ? '…' : `${e.percent}%`} color={color} size={48} />
      )}
      <div className="min-w-0">
        <p className={cn('text-[11px] font-semibold', off ? 'text-ink-muted' : 'text-ink')}>
          {e.label} <span className="font-mono text-[8.5px] font-normal text-ink-faint">{e.version ?? '—'}</span>
        </p>
        <p className="truncate text-[9.5px] text-ink-muted">{engineDetail(e)}{e.state === 'running' && e.findings.length ? ` · ${e.findings.length} findings` : ''}</p>
      </div>
    </div>
  );
}

function TargetCard({ scan, findings, ip }: { scan: Scan; findings: Finding[]; ip: string | null }): JSX.Element {
  const worst = worstSeverity(findings);
  const color = worst ? SEVERITY_HEX[worst] : 'rgb(var(--c-accent))';
  const crit = findings.filter((f) => f.severity === 'critical').length;
  const high = findings.filter((f) => f.severity === 'high').length;
  return (
    <Link to={`/scans/${scan.id}`} className="flex h-[52px] items-center justify-between rounded-[6px] border border-line-strong border-l-2 bg-canvas/30 px-[12px] hover:border-accent/40" style={{ borderLeftColor: color }}>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold text-ink">
          {scan.target} <span className="font-mono text-[8.5px] font-normal text-ink-faint">{ip ?? ''}</span>
        </span>
        <span className="block text-[9.5px] text-ink-muted">
          {findings.length} findings{crit ? ` · ${crit} critical` : high ? ` · ${high} high` : ''}
        </span>
      </span>
      <span className="rounded-[3px] border border-line-strong px-[6px] text-[8.5px] leading-[15px] text-ink-muted">{scan.status === 'running' ? 'scanning' : scan.status}</span>
    </Link>
  );
}

function LogPanel({ running, findings, className }: { running: Scan[]; findings: Finding[]; className?: string }): JSX.Element {
  const [only, setOnly] = useState<string | null>(null);
  const lines = useMemo(() => logLines(running, findings), [running, findings]);
  const engines = [...new Set(lines.map((l) => l.scanner))].filter((s) => s === 'nuclei' || s === 'zap');
  // The most recent lines, oldest first, like a tailed log.
  const shown = lines.filter((l) => !only || l.scanner === only).slice(-16);
  return (
    <section className={cn('card flex flex-col px-5 pt-[10px]', className)} aria-label="Live scanner log">
      <div className="flex items-center justify-between">
        <h2 className="text-[11.5px] font-medium text-ink">Live scanner log</h2>
        <div className="flex rounded-[5px] border border-line-strong bg-canvas/40 p-[2px] text-[10px]" role="group" aria-label="Filter log">
          {[null, ...engines].map((s) => (
            <button key={s ?? 'all'} onClick={() => setOnly(s)} aria-pressed={only === s} className={cn('rounded-[3px] px-[9px] py-[2px]', only === s ? 'bg-elevated text-ink' : 'text-ink-muted hover:text-ink')}>
              {s === null ? 'All' : s === 'zap' ? 'ZAP' : SCANNER_LABEL[s as keyof typeof SCANNER_LABEL] ?? s}
            </button>
          ))}
        </div>
      </div>
      <ol className="mt-[12px] min-h-0 flex-1 space-y-[3px] overflow-y-auto font-code text-[10.5px] leading-[17px]">
        {shown.length === 0 && <li className="text-ink-faint">Nothing reported yet.</li>}
        {shown.map((l, i) => (
          <li key={i} className="truncate">
            <span className="text-ink-faint">{formatClock(l.t)}</span> <span className="text-accent">{l.scanner}</span>{' '}
            {l.severity && <span style={{ color: SEVERITY_HEX[l.severity] }}>[{l.severity}]</span>} <span className="text-ink-muted">{l.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function TargetsPanel({ running, queued, findings, title = 'Targets & queue' }: { running: Scan[]; queued: Scan[]; findings: Finding[]; title?: string }): JSX.Element {
  const counts = (['critical', 'high', 'medium'] as Severity[]).map((s) => ({ s, n: findings.filter((f) => f.severity === s).length })).filter((c) => c.n > 0);
  const total = counts.reduce((n, c) => n + c.n, 0);
  return (
    <section className={cn('card flex flex-col px-5 pb-[12px] pt-[10px]', title === 'Queue' ? 'h-[356px]' : 'h-[294px]')} aria-label={title}>
      <h2 className={title === 'Queue' ? 'panel-title' : 'text-[11.5px] font-medium text-ink'}>{title}</h2>
      <div className="mt-[10px] space-y-[8px]">
        {running.map((s) => (
          <TargetCard key={s.id} scan={s} findings={findings.filter((f) => f.scan_id === s.id)} ip={findings.find((f) => f.scan_id === s.id && f.ip)?.ip ?? null} />
        ))}
        {queued.map((s) => (
          <Link key={s.id} to={`/scans/${s.id}`} className="flex h-[30px] items-center gap-[10px] rounded-[5px] border border-line-strong px-[10px] text-[10.5px] hover:border-accent/40">
            <span className="rounded-[3px] bg-elevated px-[5px] text-[8.5px] leading-[14px] text-ink-muted">queued</span>
            <span className="text-ink">
              {s.id} · {s.target}
            </span>
            <span className="ml-auto font-mono text-[8.5px] text-ink-faint">{s.scanners.map((n) => SCANNER_LABEL[n]).join(', ')}</span>
          </Link>
        ))}
        {!running.length && !queued.length && <p className="text-[10.5px] text-ink-faint">Nothing queued.</p>}
      </div>
      <div className={cn(title === 'Queue' ? 'mt-[14px]' : 'mt-auto')}>
        <p className="panel-title text-[9px]">Findings so far</p>
        {total ? (
          <>
            <div className="mt-[8px] flex gap-[3px]">
              {counts.map((c) => (
                <span key={c.s} className="h-[5px] rounded-full" style={{ flexGrow: c.n, background: SEVERITY_HEX[c.s] }} />
              ))}
            </div>
            <div className="mt-[6px] flex justify-between text-[9.5px] text-ink-muted">
              {counts.map((c) => (
                <span key={c.s}>
                  {c.n} {SEVERITY_LABEL[c.s].toLowerCase()}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-[6px] text-[10px] text-ink-faint">No findings from the running scans yet.</p>
        )}
      </div>
    </section>
  );
}

/** How many scan schedules are on; opens the history view, where they are listed. */
function ScheduledChip({ onClick }: { onClick: () => void }): JSX.Element {
  const on = (useScanSchedules().data?.schedules ?? []).filter((s) => s.enabled).length;
  return (
    <HeaderChip active={on > 0} onClick={onClick} title={on ? `${on} scan schedule${on === 1 ? '' : 's'} active` : 'No scan schedules'}>
      Scheduled {on}
    </HeaderChip>
  );
}
