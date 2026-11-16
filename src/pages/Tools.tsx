import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Cpu, Database, DownloadCloud, RefreshCw, Stethoscope, TriangleAlert, XCircle } from 'lucide-react';
import { CommandConsole } from '@/components/CommandConsole';
import { StatusIndicator, type StatusTone } from '@/components/StatusIndicator';
import { useDatabase, useLogs, useScanners, useScans, useTools } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { bytes, cn, formatDateTime, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import type { Diagnostics, ScanJob, ScannerHealth, ScannerInfo } from '@/lib/types';
import { Badge, Button, Card, CardHeader, ConfirmDialog, Detail, EmptyState, ErrorState, JobStatusBadge, PageHeader, SkeletonRows, useToast } from '@/ui';

const HEALTH: Record<ScannerHealth, { tone: StatusTone; label: string }> = {
  ready: { tone: 'ok', label: 'Ready' },
  degraded: { tone: 'warn', label: 'Degraded' },
  missing: { tone: 'idle', label: 'Not configured' },
  error: { tone: 'bad', label: 'Unavailable' },
  blocked: { tone: 'bad', label: 'Blocked' },
};

const ROLE: Record<string, string> = {
  nmap: 'Recon - port and service discovery',
  nuclei: 'Template checks for known vulnerabilities; reports CVSS',
  nikto: 'Web server misconfiguration checks',
  zap: 'OWASP ZAP web application scan (baseline or active)',
};

export function ToolsPage(): JSX.Element {
  const scanners = useScanners();
  const { mode } = useSession();
  const [refreshing, setRefreshing] = useState(false);
  const toast = useToast();

  const recheck = async (): Promise<void> => {
    setRefreshing(true);
    try {
      await api.scanners(true);
      await invalidate('/api/scanners', '/api/tools');
    } catch (err) {
      toast.error('Detection failed', errorMessage(err));
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="System · engines"
        title="Tools"
        description="The scanners VISTA runs. Nothing is bundled or downloaded: VISTA finds them on this machine and runs only what it detects."
        icon={<Cpu className="h-5 w-5" />}
        actions={
          <Button icon={<RefreshCw className="h-4 w-4" />} loading={refreshing} disabled={mode !== 'live'} onClick={() => void recheck()}>
            Detect again
          </Button>
        }
      />

      {scanners.loading ? (
        <SkeletonRows rows={6} />
      ) : scanners.error ? (
        <Card>
          <ErrorState error={scanners.error} onRetry={scanners.refresh} />
        </Card>
      ) : (scanners.data?.scanners ?? []).length === 0 ? (
        <Card>
          <EmptyState title="No scanner information" body="Scanner detection runs in the VISTA backend." />
        </Card>
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {scanners.data!.scanners.map((s) => (
            <ScannerCard key={s.name} scanner={s} />
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <div className="space-y-5">
          <AuxiliaryTools />
          <DatabaseCard />
        </div>
        <BackendLog />
      </div>
    </>
  );
}

function ScannerCard({ scanner: s }: { scanner: ScannerInfo }): JSX.Element {
  const toast = useToast();
  const { operator, mode } = useSession();
  const scans = useScans().data;
  const [diag, setDiag] = useState<Diagnostics | null>(s.last_diagnostics);
  const [running, setRunning] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [confirmUpdate, setConfirmUpdate] = useState(false);
  const health = HEALTH[s.health] ?? HEALTH.error;

  const history = useMemo(() => {
    const jobs: (ScanJob & { requested: string })[] = [];
    for (const scan of scans ?? []) for (const j of scan.jobs ?? []) if (j.scanner === s.name) jobs.push({ ...j, requested: scan.requested_target });
    return jobs.slice(0, 5);
  }, [scans, s.name]);

  const runDiagnostics = async (): Promise<void> => {
    setRunning(true);
    try {
      const result = await api.diagnose(s.name, operator ?? undefined);
      setDiag(result);
      await invalidate('/api/scanners', '/api/activity');
    } catch (err) {
      toast.error('Diagnostics failed to run', errorMessage(err));
    } finally {
      setRunning(false);
    }
  };

  const updateTemplates = async (): Promise<void> => {
    setUpdating(true);
    try {
      await api.updateTemplates(operator ?? undefined);
      toast.info('Template update started', 'Nuclei is downloading templates from ProjectDiscovery.');
      setConfirmUpdate(false);
      await invalidate('/api/scanners', '/api/activity');
    } catch (err) {
      toast.error('Update could not start', errorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  const templateState = s.templates?.update.state;

  return (
    <Card className="flex flex-col">
      <div className="flex flex-wrap items-start gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-semibold text-ink">{s.label}</h2>
            {s.version && <span className="font-mono text-xs text-ink-faint">v{s.version}</span>}
          </div>
          <p className="mt-0.5 text-xs text-ink-faint">{ROLE[s.name]}</p>
        </div>
        <StatusIndicator tone={health.tone} label={health.label} />
      </div>
      <div className="flex-1 space-y-4 px-5 py-4">
        {s.message && (
          <p className={cn('flex gap-2 rounded-lg border p-3 text-xs leading-relaxed', s.available ? 'border-warn/25 bg-warn/[0.05] text-ink-muted' : 'border-line-strong bg-canvas/50 text-ink-muted')}>
            <TriangleAlert className={cn('mt-0.5 h-3.5 w-3.5 shrink-0', s.available ? 'text-warn' : 'text-ink-faint')} />
            <span className="break-words">{s.message}</span>
          </p>
        )}
        <dl className="divide-y divide-line">
          <Detail label="Executable">
            <span className="break-all font-mono text-[11px]">{s.path ?? '—'}</span>
          </Detail>
          {s.perl && (
            <Detail label="Perl">
              <span className="font-mono text-[11px]">{s.perl.available ? `v${s.perl.version}` : 'not found'}</span>
            </Detail>
          )}
          {s.java && (
            <Detail label="Java">
              <span className="font-mono text-[11px]">{s.java.version ? `Java ${s.java.version}` : 'not found'}</span>
            </Detail>
          )}
          {s.formats && s.formats.length > 0 && <Detail label="Output">{s.formats.join(', ')}</Detail>}
          {s.ssl_support !== undefined && s.ssl_support !== null && <Detail label="HTTPS support">{s.ssl_support ? 'yes' : 'no (Net::SSLeay missing)'}</Detail>}
          {s.templates && (
            <Detail label="Templates">
              {s.templates.available ? (
                <span>
                  v{s.templates.version ?? '?'}
                  {s.templates.last_updated && <span className="text-ink-faint"> · {timeAgo(s.templates.last_updated)}</span>}
                </span>
              ) : (
                <span className="text-warn">not installed</span>
              )}
            </Detail>
          )}
          <Detail label="Checked">{formatDateTime(s.checked_at)}</Detail>
        </dl>

        {s.templates?.categories && Object.keys(s.templates.categories).length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(s.templates.categories).map(([c, ok]) => (
              <Badge key={c} tone={ok ? 'neutral' : 'warn'}>
                {ok ? '✓' : '✕'} {c}
              </Badge>
            ))}
          </div>
        )}
        {templateState && templateState !== 'idle' && (
          <p className="text-xs text-ink-muted">
            <StatusIndicator tone={templateState === 'running' ? 'accent' : templateState === 'succeeded' ? 'ok' : 'bad'} label={`Template update ${templateState}`} live={templateState === 'running'} />
            {s.templates?.update.message && <span className="mt-1 block break-words text-ink-faint">{s.templates.update.message}</span>}
          </p>
        )}

        {diag && (
          <div className="rounded-lg border border-line bg-canvas/40 p-3">
            <p className="mb-2 flex items-center justify-between text-xs">
              <span className={cn('font-medium', diag.passed ? 'text-ok' : 'text-bad')}>Diagnostics {diag.passed ? 'passed' : 'failed'}</span>
              <span className="text-2xs text-ink-faint">
                {timeAgo(diag.ran_at)} · {diag.duration_seconds}s
              </span>
            </p>
            <ul className="space-y-1">
              {diag.checks.map((c) => (
                <li key={c.name} className="flex items-start gap-2 text-xs">
                  {c.ok ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ok" /> : c.level === 'warning' ? <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" /> : <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bad" />}
                  <span className="min-w-0">
                    <span className="text-ink">{c.name}</span>
                    {c.detail && <span className="block break-words text-2xs text-ink-faint">{c.detail}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <p className="label mb-1.5">Recent runs</p>
          {history.length === 0 ? (
            <p className="text-xs text-ink-faint">No runs recorded.</p>
          ) : (
            <ul className="space-y-1">
              {history.map((j) => (
                <li key={j.id}>
                  <Link to={`/scans/${j.scan_id}`} className="flex items-center gap-2 rounded-md px-1 py-1 text-xs hover:bg-raised/50">
                    <JobStatusBadge status={j.status} />
                    <span className="min-w-0 flex-1 truncate font-mono text-ink-muted">{j.requested}</span>
                    <span className="text-ink-faint">{j.findings_count} findings</span>
                    <span className="w-16 text-right text-2xs text-ink-faint">{timeAgo(j.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
        <Button size="sm" icon={<Stethoscope className="h-3.5 w-3.5" />} loading={running} disabled={mode !== 'live'} onClick={() => void runDiagnostics()}>
          Run diagnostics
        </Button>
        {s.name === 'nuclei' && s.installed && (
          <Button size="sm" variant="ghost" icon={<DownloadCloud className="h-3.5 w-3.5" />} disabled={mode !== 'live' || templateState === 'running'} onClick={() => setConfirmUpdate(true)}>
            Update templates
          </Button>
        )}
        <Link to="/settings/scanners" className="ml-auto">
          <Button size="sm" variant="ghost">
            Configure path
          </Button>
        </Link>
      </div>
      <ConfirmDialog
        open={confirmUpdate}
        onClose={() => setConfirmUpdate(false)}
        onConfirm={() => void updateTemplates()}
        loading={updating}
        title="Update Nuclei templates?"
        confirmLabel="Update"
        body="Nuclei downloads the latest community templates from ProjectDiscovery's GitHub. This needs internet access and is recorded in the audit log. Scans already running are not affected."
      />
    </Card>
  );
}

function AuxiliaryTools(): JSX.Element {
  const tools = useTools();
  const aux = (tools.data ?? []).filter((t) => t.tool === 'clamscan' || t.tool === 'yara64');
  const NAMES: Record<string, string> = { clamscan: 'ClamAV', yara64: 'YARA' };
  return (
    <Card>
      <CardHeader title="Auxiliary tools" subtitle="Detected for reference; VISTA does not scan with them" />
      {tools.loading ? (
        <SkeletonRows rows={2} />
      ) : tools.error ? (
        <ErrorState error={tools.error} onRetry={tools.refresh} />
      ) : (
        <ul className="divide-y divide-line">
          {['clamscan', 'yara64'].map((name) => {
            const t = aux.find((x) => x.tool === name);
            return (
              <li key={name} className="flex items-center gap-3 px-5 py-3">
                <span className="w-16 text-[13px] font-medium text-ink">{NAMES[name]}</span>
                <StatusIndicator tone={t?.available ? 'ok' : 'idle'} label={t?.available ? 'Detected' : 'Not configured'} />
                <span className="min-w-0 flex-1 truncate text-right font-mono text-2xs text-ink-faint" title={t?.version}>
                  {t?.available ? t.version : name === 'clamscan' ? 'VISTA_CLAMSCAN_PATH' : 'VISTA_YARA_PATH'}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="border-t border-line px-5 py-3 text-2xs leading-relaxed text-ink-faint">
        These are file and malware scanners; VISTA&apos;s pipeline scans network targets. They are listed so their presence is visible - no results are produced from them.
      </p>
    </Card>
  );
}

function DatabaseCard(): JSX.Element {
  const db = useDatabase();
  return (
    <Card>
      <CardHeader title="Database" icon={<Database className="h-4 w-4" />} />
      {db.loading ? (
        <SkeletonRows rows={3} />
      ) : db.error ? (
        <ErrorState error={db.error} onRetry={db.refresh} />
      ) : db.data ? (
        <dl className="divide-y divide-line px-5 py-2">
          <Detail label="Engine">{db.data.engine}</Detail>
          <Detail label="Schema version">{db.data.schema_version ?? '—'}</Detail>
          <Detail label="Size">{bytes(db.data.size_bytes)}</Detail>
          <Detail label="Records">
            <span className="font-mono text-xs">
              {db.data.counts.scans} scans · {db.data.counts.scan_jobs} jobs · {db.data.counts.findings} findings · {db.data.counts.events} events
            </span>
          </Detail>
          <Detail label="Location">
            <span className="break-all font-mono text-[11px]">{db.data.path ?? '—'}</span>
          </Detail>
        </dl>
      ) : null}
    </Card>
  );
}

function BackendLog(): JSX.Element {
  const logs = useLogs(300);
  return (
    <div className="min-w-0">
      {logs.error ? (
        <Card>
          <CardHeader title="Backend log" />
          <ErrorState error={logs.error} onRetry={logs.refresh} />
        </Card>
      ) : (
        <CommandConsole
          title={logs.data ? `backend.log · last ${logs.data.lines.length} lines · credentials redacted` : 'backend.log'}
          lines={logs.data?.lines ?? []}
          empty={logs.loading ? 'Loading…' : 'The log is empty.'}
          height={460}
          actions={
            <Button size="sm" variant="ghost" icon={<RefreshCw className="h-3 w-3" />} loading={logs.fetching} onClick={() => void logs.refresh()}>
              Refresh
            </Button>
          }
        />
      )}
    </div>
  );
}
