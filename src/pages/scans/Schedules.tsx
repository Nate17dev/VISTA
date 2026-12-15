import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarClock, Pause, Pencil, Play, Trash2 } from 'lucide-react';
import { useScanSchedules } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { cn, formatDateTime, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import type { ScanSchedule } from '@/lib/types';
import { ConfirmDialog, ScannerBadge, SkeletonRows, useToast } from '@/ui';
import { scheduleWhen } from '../reports/Schedules';

/* Scheduled scans. The backend starts each one at its slot through the same
 * checks as a manual scan; permission is a standing confirmation tied to the
 * asset's authorization reference, and a schedule whose asset lost its
 * authorization pauses itself instead of scanning. Live data only. */

const STATUS_TONE: Record<string, string> = { started: 'text-ok', skipped: 'text-ink-faint', missed: 'text-warn', paused: 'text-warn', failed: 'text-bad' };

export function ScanSchedulesPanel({ live, onNew, onEdit }: { live: boolean; onNew: () => void; onEdit: (s: ScanSchedule) => void }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const query = useScanSchedules();
  const [busy, setBusy] = useState<string | null>(null);
  const [removing, setRemoving] = useState<ScanSchedule | null>(null);
  const [resuming, setResuming] = useState<ScanSchedule | null>(null);
  const rows = query.data?.schedules ?? [];
  const catchUp = query.data?.catch_up_hours ?? 2;

  const act = async (id: string, work: () => Promise<unknown>, done?: string): Promise<void> => {
    setBusy(id);
    try {
      await work();
      if (done) toast.success(done);
    } catch (err) {
      toast.error('Schedule not updated', errorMessage(err));
    } finally {
      await invalidate('/api/scans', '/api/activity');
      setBusy(null);
    }
  };

  const cols = 'grid-cols-[minmax(0,1.2fr)_minmax(0,1.1fr)_minmax(0,1fr)_140px_minmax(0,1.6fr)_150px]';
  return (
    <section className="card overflow-hidden px-5" aria-label="Scheduled scans">
      <div className="flex items-center justify-between pt-[11px]">
        <h2 className="flex items-center gap-2 text-[11.5px] font-medium text-ink">
          <CalendarClock className="h-3.5 w-3.5 text-ink-muted" aria-hidden /> Scheduled scans
        </h2>
        <button disabled={!live} onClick={onNew} className="text-[10.5px] text-accent hover:underline disabled:opacity-40" title={live ? undefined : 'Scheduling needs the VISTA backend'}>
          New schedule
        </button>
      </div>
      <div className={cn('hidden pb-[7px] pt-[10px] md:grid', cols)} aria-hidden>
        <span className="th">Name</span>
        <span className="th">Target</span>
        <span className="th">Scanners</span>
        <span className="th">When</span>
        <span className="th">Last run</span>
        <span className="th text-right">Actions</span>
      </div>
      {query.loading ? (
        <SkeletonRows rows={2} />
      ) : query.error && !query.data ? (
        <p className="border-t border-line py-[14px] text-center text-[11px] text-ink-faint">Schedules could not be loaded: {errorMessage(query.error)}</p>
      ) : rows.length === 0 ? (
        <p className="border-t border-line py-[14px] text-center text-[11px] text-ink-faint">
          No scheduled scans. A schedule starts a scan of an authorized asset daily or weekly, through the same checks as a manual scan.
        </p>
      ) : (
        <ul>
          {rows.map((s) => {
            const autoPaused = !s.enabled && s.last_status === 'paused';
            return (
              <li key={s.id} className={cn('grid items-center gap-y-1 border-t border-line py-[6px] text-[11px] md:min-h-[30px] md:py-0', cols, !s.enabled && !autoPaused && 'opacity-60')}>
                <span className="flex min-w-0 items-center gap-1.5 text-ink" title={`Permission confirmed by ${s.confirmed_by ?? 'operator'}${s.confirmed_at ? ` on ${formatDateTime(s.confirmed_at)}` : ''} · authorization ${s.authorization_ref ?? 'none'}`}>
                  <span className="truncate">{s.name}</span>
                  {s.asset?.environment === 'production' && (
                    <span className="shrink-0 text-warn" title="Production system">
                      <AlertTriangle className="h-3 w-3" aria-label="Production system" />
                    </span>
                  )}
                </span>
                <span className="truncate font-mono text-[10.5px] text-ink-muted" title={s.asset ? `${s.asset.name} · ${s.asset.host}` : 'The asset was removed'}>
                  {s.target}
                </span>
                <span className="flex flex-wrap gap-1">
                  {s.scanners.map((n) => (
                    <ScannerBadge key={n} scanner={n} />
                  ))}
                </span>
                <span className={autoPaused ? 'text-warn' : 'text-ink-muted'} title={s.next_run_at ? `Next: ${formatDateTime(s.next_run_at)}` : 'Paused'}>
                  {s.enabled ? scheduleWhen(s) : autoPaused ? 'Paused by VISTA' : 'Paused'}
                </span>
                <span className="truncate" title={s.last_detail ?? undefined}>
                  {s.last_run_at ? (
                    <>
                      <span className={STATUS_TONE[s.last_status ?? ''] ?? 'text-ink-muted'}>{s.last_status}</span>
                      <span className="text-ink-faint"> · {timeAgo(s.last_run_at)}</span>
                      {s.last_status === 'started' && s.last_scan_id ? (
                        <>
                          <span className="text-ink-faint"> · </span>
                          <Link to={`/scans/${s.last_scan_id}`} className="text-accent hover:underline">
                            view scan
                          </Link>
                        </>
                      ) : (
                        s.last_detail && <span className="text-ink-faint"> · {s.last_detail}</span>
                      )}
                    </>
                  ) : (
                    <span className="text-ink-faint">{s.next_run_at ? `first run ${formatDateTime(s.next_run_at)}` : 'not run yet'}</span>
                  )}
                </span>
                <span className="flex justify-end gap-[6px]">
                  <IconButton label={`Run ${s.name} now`} disabled={!live || busy === s.id} onClick={() => void act(s.id, () => api.runScanSchedule(s.id, operator ?? undefined), 'Scan started')}>
                    Run now
                  </IconButton>
                  <IconButton
                    label={s.enabled ? `Pause ${s.name}` : `Resume ${s.name}`}
                    disabled={!live || busy === s.id}
                    onClick={() => (s.enabled ? void act(s.id, () => api.updateScanSchedule(s.id, { enabled: false, actor: operator ?? undefined }), 'Schedule paused') : setResuming(s))}
                  >
                    {s.enabled ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  </IconButton>
                  <IconButton label={`Edit ${s.name}`} disabled={!live || busy === s.id} onClick={() => onEdit(s)}>
                    <Pencil className="h-3 w-3" />
                  </IconButton>
                  <IconButton label={`Remove ${s.name}`} disabled={!live || busy === s.id} onClick={() => setRemoving(s)}>
                    <Trash2 className="h-3 w-3" />
                  </IconButton>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <p className="border-t border-line py-[8px] text-[10px] text-ink-faint">
        Schedules run only while VISTA is open or running in the tray. A time missed while VISTA was closed starts late only within {catchUp} hours; after that it is
        recorded as missed.
      </p>
      <ConfirmDialog
        open={resuming !== null}
        onClose={() => setResuming(null)}
        onConfirm={() => {
          const s = resuming;
          setResuming(null);
          if (s) void act(s.id, () => api.updateScanSchedule(s.id, { enabled: true, actor: operator ?? undefined }, true), 'Schedule resumed');
        }}
        title={`Resume "${resuming?.name ?? ''}"?`}
        body={
          resuming
            ? `${resuming.last_status === 'paused' && resuming.last_detail ? `${resuming.last_detail} ` : ''}Resuming confirms again that you have permission to scan ${resuming.target} every time this schedule runs. The confirmation is stored under ${operator ?? 'your name'} with the asset's current authorization reference.`
            : ''
        }
        confirmLabel="Confirm permission and resume"
      />
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          const s = removing;
          setRemoving(null);
          if (s) void act(s.id, () => api.deleteScanSchedule(s.id, operator ?? undefined), 'Schedule removed');
        }}
        title={`Remove "${removing?.name ?? ''}"?`}
        body="No more scans will be started for it. Scans it already ran stay in the scan history."
        confirmLabel="Remove schedule"
        tone="danger"
      />
    </section>
  );
}

function IconButton({ label, children, onClick, disabled }: { label: string; children: React.ReactNode; onClick: () => void; disabled?: boolean }): JSX.Element {
  return (
    <button
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-[18px] items-center rounded-[3px] border border-line-strong px-[6px] text-[9.5px] text-ink-muted hover:text-ink disabled:opacity-40"
    >
      {children}
    </button>
  );
}
