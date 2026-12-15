import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, ChevronDown, Crosshair, DownloadCloud, FolderCog, HardDrive, Play, ShieldAlert, ShieldCheck, TriangleAlert, Wrench, XCircle } from 'lucide-react';
import { HudFrame } from '@/components/HudFrame';
import { StatusIndicator, type StatusTone } from '@/components/StatusIndicator';
import { useSession } from '@/app/session';
import { api, errorMessage, paths } from '@/lib/api';
import { bytes, cn, formatDateTime, timeAgo } from '@/lib/format';
import { invalidate, useQuery } from '@/lib/query';
import type { OpsState, OpsStatus, OpsToolStatus } from '@/lib/types';
import { Badge, Button, Card, CardHeader, Detail, ErrorState, SkeletonRows, useToast } from '@/ui';

export const OPS_STATE: Record<OpsState, { tone: StatusTone; label: string }> = {
  ready: { tone: 'ok', label: 'Ready - verified' },
  degraded: { tone: 'warn', label: 'Degraded' },
  failed: { tone: 'bad', label: 'Failed self-test' },
  configuration_required: { tone: 'warn', label: 'Configuration required' },
  not_installed: { tone: 'idle', label: 'Not installed' },
  unavailable: { tone: 'bad', label: 'Unavailable' },
  not_tested: { tone: 'accent', label: 'Not verified' },
  running: { tone: 'accent', label: 'Self-test running' },
};

const ROLE: Record<string, string> = {
  nmap: 'Port and service discovery',
  nuclei: 'Template-based vulnerability checks',
  zap: 'Web application scanning',
  nikto: 'Web server misconfiguration checks',
  yara: 'Rule-based file matching',
  clamav: 'Signature-based malware detection',
};

/** Polls fast only while something is running. */
function useOpsStatus() {
  const [busy, setBusy] = useState(false);
  const q = useQuery(paths.opsStatus, api.opsStatus, { poll: busy ? 2500 : 60_000 });
  const nowBusy = Boolean(q.data?.tools.some((t) => t.state === 'running' || t.signature_update_running));
  useEffect(() => setBusy(nowBusy), [nowBusy]);
  return q;
}

export function OperationsCenter(): JSX.Element {
  const status = useOpsStatus();
  const { mode, operator } = useSession();
  const toast = useToast();
  const live = mode === 'live';
  const [open, setOpen] = useState<string | null>(null);

  const verifyTool = async (t: OpsToolStatus): Promise<void> => {
    try {
      await api.opsVerify(t.name, operator ?? undefined);
      toast.success(`${t.label} self-test started`, 'It runs against VISTA’s own loopback server or synthetic files only.');
      await invalidate(paths.opsStatus);
    } catch (err) {
      toast.error(`Could not start the ${t.label} self-test`, errorMessage(err));
    }
  };

  const verifyAll = async (data: OpsStatus): Promise<void> => {
    const candidates = data.tools.filter((t) => t.state !== 'running');
    for (const t of candidates) {
      try {
        await api.opsVerify(t.name, operator ?? undefined);
      } catch {
        /* one failure must not stop the others; each tool reports its own result */
      }
    }
    toast.success(`${candidates.length} checks started`, 'Installed tools are self-tested; missing ones are diagnosed.');
    await invalidate(paths.opsStatus);
  };

  const updateSignatures = async (): Promise<void> => {
    try {
      await api.updateClamavSignatures(operator ?? undefined);
      toast.success('ClamAV signature download started', 'From the official ClamAV mirror into VISTA’s own folder. This can take several minutes.');
      await invalidate(paths.opsStatus, paths.intelHistory);
    } catch (err) {
      toast.error('Signature update could not start', errorMessage(err));
    }
  };

  return (
    <HudFrame>
      <Card className="min-w-0">
        <CardHeader
          title="Operations Center"
          subtitle={
            status.data
              ? `${status.data.ready} of ${status.data.total} tools verified ready · a tool is “ready” only after a functional self-test passes`
              : 'Verified tool readiness'
          }
          icon={<ShieldCheck className="h-4 w-4" />}
          actions={
            status.data ? (
              <Button size="sm" variant="primary" icon={<Play className="h-3.5 w-3.5" />} disabled={!live} onClick={() => void verifyAll(status.data!)}>
                Verify all
              </Button>
            ) : undefined
          }
        />
        {status.loading ? (
          <SkeletonRows rows={6} />
        ) : status.error ? (
          <ErrorState error={status.error} onRetry={status.refresh} />
        ) : (
          <>
            <ul className="divide-y divide-line">
              {status.data!.tools.map((t) => (
                <ToolRow
                  key={t.name}
                  t={t}
                  live={live}
                  expanded={open === t.name}
                  onToggle={() => setOpen((o) => (o === t.name ? null : t.name))}
                  onVerify={() => void verifyTool(t)}
                  onUpdateSignatures={() => void updateSignatures()}
                />
              ))}
            </ul>
            <MonitorLine monitor={status.data!.monitor} />
          </>
        )}
      </Card>
    </HudFrame>
  );
}

function ToolRow({
  t,
  live,
  expanded,
  onToggle,
  onVerify,
  onUpdateSignatures,
}: {
  t: OpsToolStatus;
  live: boolean;
  expanded: boolean;
  onToggle: () => void;
  onVerify: () => void;
  onUpdateSignatures: () => void;
}): JSX.Element {
  const s = OPS_STATE[t.state];
  const last = t.last_check;
  return (
    <li className="px-5 py-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <button onClick={onToggle} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-expanded={expanded} aria-label={`${t.label} details`}>
          <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 text-ink-faint transition-transform', expanded && 'rotate-180')} aria-hidden />
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-ink">
              {t.label} <span className="font-normal text-ink-faint">· {ROLE[t.name]}</span>
            </p>
            <p className="truncate text-2xs text-ink-faint" title={t.reason ?? undefined}>
              {t.version ? `${t.version} · ` : ''}
              {last?.finished_at ? `checked ${timeAgo(last.finished_at)}` : 'never checked'}
              {t.reason && t.state !== 'ready' ? ` · ${t.reason}` : ''}
            </p>
          </div>
        </button>
        <StatusIndicator tone={s.tone} label={s.label} live={t.state === 'running'} />
        {t.name === 'clamav' && t.can_update_signatures && (
          <Button size="sm" icon={<DownloadCloud className="h-3.5 w-3.5" />} loading={t.signature_update_running} disabled={!live || t.signature_update_running} onClick={onUpdateSignatures}>
            {t.signature_update_running ? 'Downloading…' : 'Update signatures'}
          </Button>
        )}
        <Button
          size="sm"
          icon={<Play className="h-3.5 w-3.5" />}
          loading={t.state === 'running'}
          disabled={!live || t.state === 'running'}
          onClick={onVerify}
          title={t.installed ? 'Run a functional self-test' : 'Find out why it is missing (e.g. antivirus quarantine)'}
        >
          {t.installed ? 'Verify' : 'Diagnose'}
        </Button>
      </div>
      {expanded && (
        <div className="mt-3 space-y-3 pl-6">
          {t.path && <p className="break-all font-mono text-2xs text-ink-faint">{t.path}</p>}
          {t.signatures && (
            <p className="text-xs text-ink-muted">
              Signatures:{' '}
              {t.signatures.available ? (
                <>
                  daily v{t.signatures.daily_version}, {t.signatures.signatures.toLocaleString()} signatures, built {formatDateTime(t.signatures.built)}
                  {t.signatures.stale && <Badge tone="warn" className="ml-2">Stale</Badge>}
                </>
              ) : (
                'none yet - VISTA keeps its own copy in its data folder (no administrator rights needed)'
              )}
            </p>
          )}
          {last ? (
            <div>
              <p className="mb-1.5 text-2xs uppercase tracking-[0.12em] text-ink-faint">
                Last check · {formatDateTime(last.finished_at)} · {last.trigger === 'monitor' ? 'monitor' : last.actor ?? 'operator'}
                {last.duration_seconds != null && ` · ${last.duration_seconds}s`}
              </p>
              <ul className="space-y-1">
                {last.checks.map((c, i) => (
                  <li key={`${c.name}:${i}`} className="flex gap-2 text-xs">
                    {c.ok ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" />
                    ) : c.level === 'warning' ? (
                      <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bad" />
                    )}
                    <span className="min-w-0">
                      <span className="text-ink">{c.name}</span>
                      {c.detail && <span className="break-words text-ink-faint"> - {c.detail}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-xs text-ink-faint">No self-test recorded yet.</p>
          )}
          <ToolHistory tool={t} />
        </div>
      )}
    </li>
  );
}

function ToolHistory({ tool }: { tool: OpsToolStatus }): JSX.Element | null {
  const history = useQuery(paths.opsHistory(tool.name), () => api.opsHistory(tool.name));
  const rows = history.data ?? [];
  if (rows.length < 2) return null;
  return (
    <div>
      <p className="mb-1.5 text-2xs uppercase tracking-[0.12em] text-ink-faint">History</p>
      <ul className="space-y-0.5">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center gap-2 text-2xs text-ink-muted">
            <span className="w-32 shrink-0 font-mono text-ink-faint">{formatDateTime(r.finished_at ?? r.started_at)}</span>
            <StatusIndicator tone={OPS_STATE[r.state].tone} label={OPS_STATE[r.state].label} />
            <span className="truncate">{r.trigger === 'monitor' ? 'monitor' : r.actor ?? 'operator'}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MonitorLine({ monitor }: { monitor: OpsStatus['monitor'] }): JSX.Element {
  return (
    <p className="flex items-center gap-2 border-t border-line px-5 py-2.5 text-2xs text-ink-faint">
      <Activity className="h-3.5 w-3.5" aria-hidden />
      {monitor.started_at
        ? `Monitor active · every ${Math.round((monitor.interval_seconds ?? 0) / 60)} min · ${monitor.last_run ? `last pass ${timeAgo(monitor.last_run)}` : 'first pass pending'}${monitor.last_error ? ` · last error: ${monitor.last_error}` : ''}`
        : 'Monitor not running in this backend process'}
    </p>
  );
}

export function KevCard(): JSX.Element {
  const status = useQuery(paths.kevStatus, api.kevStatus, { poll: 15_000 });
  const { mode, operator } = useSession();
  const toast = useToast();
  const live = mode === 'live';
  const k = status.data;

  const update = async (): Promise<void> => {
    try {
      await api.updateKev(operator ?? undefined);
      toast.success('CISA KEV catalog download started', 'From CISA’s public feed into VISTA’s own folder.');
      await invalidate(paths.kevStatus, paths.opsStatus, paths.intelHistory);
    } catch (err) {
      toast.error('KEV catalog update could not start', errorMessage(err));
    }
  };

  return (
    <Card>
      <CardHeader
        title="CISA KEV catalog"
        subtitle="Flags findings whose CVE is confirmed as actively exploited"
        icon={<ShieldAlert className="h-4 w-4" />}
        actions={
          <Button size="sm" icon={<DownloadCloud className="h-3.5 w-3.5" />} loading={k?.update_running} disabled={!live || k?.update_running} onClick={() => void update()}>
            {k?.update_running ? 'Downloading…' : k?.available ? 'Update' : 'Download'}
          </Button>
        }
      />
      {status.loading ? (
        <SkeletonRows rows={2} />
      ) : status.error || !k ? (
        <ErrorState error={status.error} onRetry={status.refresh} />
      ) : (
        <dl className="divide-y divide-line px-5 py-2">
          <Detail label="Status">
            {k.available ? (
              <span className="flex items-center gap-2">
                v{k.catalog_version} · {k.count.toLocaleString()} known exploited vulnerabilities
                {k.stale && <Badge tone="warn">Stale</Badge>}
              </span>
            ) : (
              <span className="text-ink-faint">not downloaded yet - findings are not checked against it</span>
            )}
          </Detail>
          {k.date_released && <Detail label="Released">{formatDateTime(k.date_released)}</Detail>}
        </dl>
      )}
    </Card>
  );
}

export function EpssCard(): JSX.Element {
  const status = useQuery(paths.epssStatus, api.epssStatus, { poll: 15_000 });
  const { mode, operator } = useSession();
  const toast = useToast();
  const live = mode === 'live';
  const e = status.data;

  const update = async (): Promise<void> => {
    try {
      await api.updateEpss(operator ?? undefined);
      toast.success('EPSS scores download started', 'The whole daily file from FIRST’s public feed - your CVEs are never sent anywhere.');
      await invalidate(paths.epssStatus, paths.opsStatus, paths.intelHistory);
    } catch (err) {
      toast.error('EPSS scores update could not start', errorMessage(err));
    }
  };

  return (
    <Card>
      <CardHeader
        title="FIRST EPSS scores"
        subtitle="Ranks findings by the modelled chance of exploitation in the next 30 days"
        icon={<Crosshair className="h-4 w-4" />}
        actions={
          <Button size="sm" icon={<DownloadCloud className="h-3.5 w-3.5" />} loading={e?.update_running} disabled={!live || e?.update_running} onClick={() => void update()}>
            {e?.update_running ? 'Downloading…' : e?.available ? 'Update' : 'Download'}
          </Button>
        }
      />
      {status.loading ? (
        <SkeletonRows rows={2} />
      ) : status.error || !e ? (
        <ErrorState error={status.error} onRetry={status.refresh} />
      ) : (
        <dl className="divide-y divide-line px-5 py-2">
          <Detail label="Status">
            {e.available ? (
              <span className="flex items-center gap-2">
                {e.count.toLocaleString()} CVEs scored{e.model_version ? ` · model ${e.model_version}` : ''}
                {e.stale && <Badge tone="warn">Stale</Badge>}
              </span>
            ) : (
              <span className="text-ink-faint">not downloaded yet - findings are ranked without it</span>
            )}
          </Detail>
          {e.score_date && <Detail label="Scores for">{formatDateTime(e.score_date)}</Detail>}
        </dl>
      )}
    </Card>
  );
}

export function EnvironmentCard(): JSX.Element {
  const env = useQuery(paths.opsEnvironment, api.opsEnvironment);
  const e = env.data;
  return (
    <Card>
      <CardHeader title="Environment" icon={<HardDrive className="h-4 w-4" />} />
      {env.loading ? (
        <SkeletonRows rows={3} />
      ) : env.error || !e ? (
        <ErrorState error={env.error} onRetry={env.refresh} />
      ) : (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 px-5 py-4 text-xs">
          <Item label="System" value={`${e.os.system} ${e.os.release} (${e.os.machine})`} />
          <Item label="Backend" value={`Python ${e.python}${e.frozen ? ' · packaged' : ' · development'}`} />
          <Item label="CPU" value={`${e.cpu_count} logical cores`} />
          <Item label="Memory" value={e.memory ? `${bytes(e.memory.available)} free of ${bytes(e.memory.total)}` : 'unavailable'} />
          <Item label="Disk (VISTA data)" value={`${bytes(e.disk.free)} free of ${bytes(e.disk.total)}`} warn={e.disk.low} />
          <Item
            label="VISTA folders"
            value={Object.values(e.directories).every((d) => d.exists && d.writable) ? 'all present and writable' : Object.entries(e.directories).filter(([, d]) => !d.exists || !d.writable).map(([k]) => k).join(', ') + ' need repair'}
            warn={!Object.values(e.directories).every((d) => d.exists && d.writable)}
          />
        </dl>
      )}
    </Card>
  );
}

function Item({ label, value, warn }: { label: string; value: string; warn?: boolean }): JSX.Element {
  return (
    <div className="min-w-0">
      <dt className="text-2xs uppercase tracking-[0.12em] text-ink-faint">{label}</dt>
      <dd className={cn('mt-0.5 break-words', warn ? 'text-warn' : 'text-ink')}>{value}</dd>
    </div>
  );
}

const REPAIRS: { action: string; label: string; detail: string }[] = [
  { action: 'directories', label: 'Recreate VISTA folders', detail: 'Creates any missing config, database, logs, reports, temp or tools folder in VISTA’s own data directory.' },
  { action: 'detection-cache', label: 'Re-detect tools', detail: 'Clears VISTA’s cached tool detection and looks again.' },
  { action: 'selftest-temp', label: 'Clean self-test scratch', detail: 'Removes leftover files from interrupted self-tests in VISTA’s temp folder.' },
];

export function RepairsCard(): JSX.Element {
  const { mode, operator } = useSession();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const run = async (action: string, label: string): Promise<void> => {
    setBusy(action);
    try {
      const r = await api.opsRepair(action, operator ?? undefined);
      if (r.ok) toast.success(label, r.changes.join(', ') || 'Nothing needed changing');
      else toast.error(`${label}: problems remain`, r.problems.join(', '));
      await invalidate(paths.opsEnvironment, paths.opsStatus, '/api/scanners');
    } catch (err) {
      toast.error(`${label} failed`, errorMessage(err));
    } finally {
      setBusy(null);
    }
  };
  return (
    <Card>
      <CardHeader title="Safe repairs" subtitle="Application-owned state only · every repair is recorded in the activity log" icon={<Wrench className="h-4 w-4" />} />
      <ul className="divide-y divide-line">
        {REPAIRS.map((r) => (
          <li key={r.action} className="flex items-center gap-3 px-5 py-3">
            <FolderCog className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-ink">{r.label}</p>
              <p className="text-2xs text-ink-faint">{r.detail}</p>
            </div>
            <Button size="sm" loading={busy === r.action} disabled={mode !== 'live' || busy !== null} onClick={() => void run(r.action, r.label)}>
              Run
            </Button>
          </li>
        ))}
      </ul>
      <p className="border-t border-line px-5 py-3 text-2xs leading-relaxed text-ink-faint">
        VISTA never changes antivirus, firewall or system security settings, and never installs software with administrator rights on its own.
      </p>
    </Card>
  );
}
