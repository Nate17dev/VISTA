import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Pause,
  Play,
  RotateCcw,
  Square,
  Terminal,
  ChevronsDown,
  CheckCircle2,
  Loader2,
  Circle,
  XCircle,
  MinusCircle,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import {
  Panel,
  PanelHeader,
  Badge,
  Button,
  ProgressBar,
  DemoBadge,
  ConfirmDialog,
  useToast,
  LinkButton,
  SeverityBadge,
} from '@/components/ui';
import { MOCK_SCANS, SCAN_TYPE_PRESETS, SCANNER_CATALOG } from '@/services/mock/scans';
import { useScanSimulation } from '@/hooks/useScanSimulation';
import { ENV_CLASS, ENV_LABEL, SEVERITY_HEX } from '@/utils/severity';
import { absoluteTime, clock, shortTime } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { ScanLogLine, ScannerId } from '@/types';

const LEVEL_STYLE: Record<ScanLogLine['level'], { tag: string; className: string }> = {
  info: { tag: 'INFO', className: 'text-ink-muted' },
  ok: { tag: ' OK ', className: 'text-state-ok' },
  warn: { tag: 'WARN', className: 'text-sev-medium' },
  error: { tag: 'FAIL', className: 'text-sev-critical' },
  ai: { tag: ' AI ', className: 'text-accent' },
};

const SCANNER_STATE_ICON = {
  idle: <Circle className="h-3 w-3" />,
  running: <Loader2 className="h-3 w-3 animate-spin" />,
  done: <CheckCircle2 className="h-3 w-3" />,
  failed: <XCircle className="h-3 w-3" />,
  skipped: <MinusCircle className="h-3 w-3" />,
} as const;

const SCANNER_STATE_CLASS = {
  idle: 'text-ink-dim',
  running: 'text-accent',
  done: 'text-state-ok',
  failed: 'text-sev-critical',
  skipped: 'text-ink-dim/60',
} as const;

export function ScanMonitor(): JSX.Element {
  const { scanId } = useParams();
  const scan = MOCK_SCANS.find((s) => s.id === scanId) ?? MOCK_SCANS[0];
  const live = scan.status === 'running' || scan.status === 'queued';

  const sim = useScanSimulation(live, live ? 14 : 0);
  const { push } = useToast();
  const [autoScroll, setAutoScroll] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [levelFilter, setLevelFilter] = useState<'all' | 'warn'>('all');
  const terminalRef = useRef<HTMLDivElement>(null);

  const phases = live ? sim.phases : scan.phases;
  const progress = live ? sim.progress : scan.progress;
  const elapsed = live ? scan.elapsedSec + sim.elapsedSec : scan.elapsedSec;

  const scannerStates = useMemo(() => {
    if (!live) {
      return SCANNER_CATALOG.reduce(
        (acc, s) => ({ ...acc, [s.id]: scan.scanners.find((x) => x.id === s.id)?.state ?? 'skipped' }),
        {} as Record<ScannerId, 'idle' | 'running' | 'done' | 'failed' | 'skipped'>,
      );
    }
    return sim.scanners;
  }, [live, sim.scanners, scan.scanners]);

  const logs = useMemo(
    () => (levelFilter === 'all' ? sim.logs : sim.logs.filter((l) => l.level === 'warn' || l.level === 'error')),
    [sim.logs, levelFilter],
  );

  useEffect(() => {
    if (!autoScroll || !terminalRef.current) return;
    terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
  }, [logs.length, autoScroll]);

  const currentPhase = phases.find((p) => p.status === 'active') ?? phases[phases.length - 1];
  const findings = live ? sim.findings : scan.findingCounts;

  return (
    <div>
      <PageHeader
        stage="scan"
        crumbs={[{ label: 'Scans', to: '/scans' }, { label: scan.reference }]}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span className="mono">Scan #{scan.reference}</span>
            {live && sim.running ? (
              <span className="inline-flex items-center gap-2 rounded border border-accent/35 bg-accent/[0.09] px-2.5 py-1 text-[12px] font-medium text-accent">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70 motion-optional" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                SCANNING
              </span>
            ) : (
              <Badge size="sm" tone={scan.status === 'completed' ? 'ok' : scan.status === 'failed' ? 'bad' : 'muted'} dot>
                {scan.status.toUpperCase()}
              </Badge>
            )}
          </span>
        }
        meta={
          <>
            <Meta
              label="Target"
              value={
                <Link to={`/assets/${scan.assetId}`} className="hover:text-accent">
                  {scan.assetName}
                </Link>
              }
            />
            <Meta label="Host" value={<span className="mono">{scan.assetHost}</span>} />
            <Meta label="Started" value={absoluteTime(scan.startedAt)} />
            <Meta label="Elapsed" value={<span className="mono text-accent">{clock(elapsed)}</span>} />
            <Meta label="Current phase" value={currentPhase?.label ?? '—'} />
            <Badge size="xs" className={ENV_CLASS[scan.environment]}>
              {ENV_LABEL[scan.environment]}
            </Badge>
            <DemoBadge label="Simulated run" />
          </>
        }
        actions={
          live ? (
            <>
              <Button
                variant="quiet"
                icon={sim.running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                onClick={() => (sim.running ? sim.pause() : sim.start())}
              >
                {sim.running ? 'Pause view' : 'Resume view'}
              </Button>
              <Button variant="quiet" icon={<RotateCcw className="h-3.5 w-3.5" />} onClick={sim.reset}>
                Replay
              </Button>
              <Button variant="danger" icon={<Square className="h-3.5 w-3.5" />} onClick={() => setConfirmCancel(true)}>
                Cancel scan
              </Button>
            </>
          ) : (
            <LinkButton to="/scans/configure" variant="primary" icon={<Play className="h-3.5 w-3.5" />}>
              Run again
            </LinkButton>
          )
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        {/* Pipeline */}
        <Panel accent className="overflow-hidden">
          <PanelHeader
            title="Scan pipeline"
            subtitle="Each stage completes before the next begins"
            actions={
              <div className="flex items-center gap-3">
                <span className="mono text-[13px] font-semibold text-accent">{progress}%</span>
                <DemoBadge />
              </div>
            }
          />
          <div className="px-5 py-4">
            <ProgressBar value={progress} animated={live && sim.running} height="h-1" className="mb-5" />
            <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8">
              {phases.map((phase, i) => (
                <li key={phase.id} className="relative">
                  <div
                    className={cn(
                      'h-full rounded-card border px-3 py-2.5 transition-all duration-300',
                      phase.status === 'active'
                        ? 'border-accent/45 bg-accent/[0.07]'
                        : phase.status === 'complete'
                          ? 'border-state-ok/25 bg-state-ok/[0.04]'
                          : phase.status === 'failed'
                            ? 'border-sev-critical/40 bg-sev-critical/[0.06]'
                            : 'border-hairline/40 bg-white/[0.015]',
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          'mono text-[10px]',
                          phase.status === 'active'
                            ? 'text-accent'
                            : phase.status === 'complete'
                              ? 'text-state-ok'
                              : 'text-ink-dim',
                        )}
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {phase.status === 'complete' ? (
                        <CheckCircle2 className="h-3 w-3 text-state-ok" />
                      ) : phase.status === 'active' ? (
                        <Loader2 className="h-3 w-3 animate-spin text-accent" />
                      ) : phase.status === 'failed' ? (
                        <XCircle className="h-3 w-3 text-sev-critical" />
                      ) : null}
                    </div>
                    <p
                      className={cn(
                        'mt-1 text-[11px] font-medium leading-snug',
                        phase.status === 'active' ? 'text-accent' : phase.status === 'complete' ? 'text-ink-muted' : 'text-ink-dim',
                      )}
                    >
                      {phase.label}
                    </p>
                    {phase.status === 'active' ? (
                      <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-white/[0.08]">
                        <div
                          className="h-full rounded-full bg-accent transition-[width] duration-500 ease-swift"
                          style={{ width: `${phase.progress}%` }}
                        />
                      </div>
                    ) : phase.status === 'complete' && phase.durationSec ? (
                      <p className="mono mt-2 text-[10px] text-ink-dim">{phase.durationSec}s</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Panel>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_300px]">
          {/* Terminal */}
          <Panel className="flex min-h-[420px] flex-col overflow-hidden">
            <PanelHeader
              icon={<Terminal className="h-4 w-4" />}
              title="Scanner output"
              subtitle="Live transcript from the running engines"
              actions={
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setLevelFilter((f) => (f === 'all' ? 'warn' : 'all'))}
                    data-cursor="action"
                    className={cn(
                      'rounded border px-2 py-1 text-[10px] transition-colors',
                      levelFilter === 'warn'
                        ? 'border-sev-medium/40 bg-sev-medium/10 text-sev-medium'
                        : 'border-hairline/60 text-ink-faint hover:text-ink',
                    )}
                  >
                    {levelFilter === 'warn' ? 'Warnings only' : 'All levels'}
                  </button>
                  <button
                    onClick={() => setAutoScroll((v) => !v)}
                    data-cursor="action"
                    className={cn(
                      'inline-flex items-center gap-1 rounded border px-2 py-1 text-[10px] transition-colors',
                      autoScroll
                        ? 'border-accent/35 bg-accent/[0.08] text-accent'
                        : 'border-hairline/60 text-ink-faint hover:text-ink',
                    )}
                  >
                    <ChevronsDown className="h-3 w-3" />
                    Follow
                  </button>
                </div>
              }
            />
            <div
              ref={terminalRef}
              className="min-h-0 flex-1 overflow-y-auto bg-canvas-deep/70 py-2"
              onWheel={() => setAutoScroll(false)}
            >
              {logs.map((line) => {
                const style = LEVEL_STYLE[line.level];
                return (
                  <div key={line.id} className="terminal-line group hover:bg-white/[0.025]">
                    <span className="shrink-0 select-none text-ink-dim">{shortTime(line.ts)}</span>
                    <span className={cn('shrink-0 select-none', style.className)}>[{style.tag}]</span>
                    {line.scanner ? <span className="shrink-0 select-none text-accent-indigo/80">{line.scanner}</span> : null}
                    <span className="min-w-0 flex-1 text-ink-muted">{line.message}</span>
                  </div>
                );
              })}
              {live && sim.running ? (
                <div className="terminal-line">
                  <span className="shrink-0 text-ink-dim">{shortTime(new Date().toISOString())}</span>
                  <span className="inline-block h-3.5 w-1.5 animate-pulse bg-accent align-middle motion-optional" />
                </div>
              ) : null}
            </div>
            <div className="flex items-center justify-between border-t border-hairline/40 px-4 py-2 text-[10px] text-ink-dim">
              <span>{logs.length} lines</span>
              <span>Transcript is descriptive only — VISTA never prints operational attack instructions.</span>
            </div>
          </Panel>

          {/* Side panel */}
          <aside className="space-y-4">
            <Panel>
              <PanelHeader title="Scanner status" dense />
              <ul className="divide-y divide-hairline/25">
                {SCANNER_CATALOG.map((scanner) => {
                  const state = scannerStates[scanner.id];
                  return (
                    <li key={scanner.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className={SCANNER_STATE_CLASS[state]}>{SCANNER_STATE_ICON[state]}</span>
                        <span className="truncate text-[12px] text-ink-muted">{scanner.label}</span>
                      </span>
                      <span className={cn('shrink-0 text-[10px] uppercase tracking-wide', SCANNER_STATE_CLASS[state])}>
                        {state}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Panel>

            <Panel>
              <PanelHeader title="Findings so far" subtitle="Updates as the pipeline progresses" dense />
              <div className="space-y-2.5 px-4 py-3.5">
                {(['critical', 'high', 'medium', 'low'] as const).map((sev) => (
                  <div key={sev} className="flex items-center gap-3">
                    <SeverityBadge severity={sev} size="xs" showDot={false} className="w-[74px] justify-center" />
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <span
                        className="block h-full rounded-full transition-[width] duration-500"
                        style={{ width: `${Math.min(100, findings[sev] * 25)}%`, background: SEVERITY_HEX[sev] }}
                      />
                    </span>
                    <span className="mono w-4 text-right text-[12px] text-ink">{findings[sev]}</span>
                  </div>
                ))}
                <p className="pt-1 text-[10px] leading-relaxed text-ink-dim">
                  Counts are provisional until the AI analysis and prioritisation phases complete.
                </p>
              </div>
            </Panel>

            <Panel>
              <PanelHeader title="Configuration" dense />
              <dl className="space-y-2.5 px-4 py-3.5 text-[11px]">
                <Row label="Profile" value={SCAN_TYPE_PRESETS[scan.type].label} />
                <Row label="Rate limit" value={`${scan.options.rateLimitRps} req/s`} />
                <Row label="Concurrency" value={String(scan.options.maxConcurrency)} />
                <Row label="Robots.txt" value={scan.options.respectRobotsTxt ? 'Respected' : 'Ignored'} />
                <Row label="Triggered by" value={scan.triggeredBy} />
              </dl>
            </Panel>
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => {
          setConfirmCancel(false);
          sim.pause();
          push({
            tone: 'warning',
            title: 'Scan cancelled',
            detail: `${scan.reference} stopped. Findings already collected are retained.`,
          });
        }}
        tone="danger"
        title="Cancel this scan"
        confirmLabel="Cancel scan"
        cancelLabel="Keep scanning"
        body={
          <p>
            Cancelling stops all further requests to <span className="mono text-ink">{scan.assetHost}</span> immediately. Findings
            already collected are kept, but the run will be incomplete and coverage gaps will not be recorded as clean.
          </p>
        }
        checklist={[
          'Findings collected so far are retained and remain attributable to this scan.',
          'Remaining phases will not run — the asset will show partial coverage.',
          'The cancellation is recorded in the audit log against your account.',
        ]}
      />
    </div>
  );
}

function Meta({ label, value }: { label: string; value: React.ReactNode }): JSX.Element {
  return (
    <span className="inline-flex items-baseline gap-1.5 text-[11px]">
      <span className="text-ink-dim">{label}</span>
      <span className="text-ink-muted">{value}</span>
    </span>
  );
}

function Row({ label, value }: { label: string; value: string }): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-ink-dim">{label}</dt>
      <dd className="truncate text-ink-muted">{value}</dd>
    </div>
  );
}
