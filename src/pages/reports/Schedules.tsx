import { useEffect, useState } from 'react';
import { CalendarClock, Pause, Play, Trash2 } from 'lucide-react';
import { useAssets, useReportSchedules } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { cn, formatDateTime, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import { REPORT_SECTIONS, type ReportFormat, type ReportOptions, type ReportSchedule, type ScheduleCadence } from '@/lib/types';
import { Button, ConfirmDialog, Field, Input, Modal, Select, SkeletonRows, useToast } from '@/ui';

/* Scheduled reports. The backend renders the newest finished scan of an asset
 * (or of the workspace) with saved options, daily or weekly at an hour of this
 * machine's local time, into the "scheduled" folder of its reports directory.
 * It only reads results: a schedule never starts a scan. */

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const FORMATS: ReportFormat[] = ['pdf', 'html', 'json', 'csv', 'sarif'];

export const scheduleWhen = (s: Pick<ReportSchedule, 'cadence' | 'weekday' | 'hour'>): string =>
  `${s.cadence === 'daily' ? 'Daily' : `${WEEKDAYS[s.weekday ?? 0]}s`} at ${String(s.hour).padStart(2, '0')}:00`;

export function ScheduleDialog({ open, onClose, options, assetId }: { open: boolean; onClose: () => void; options: ReportOptions; assetId: string | null }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const assets = useAssets();
  const [name, setName] = useState('');
  const [asset, setAsset] = useState<string>('');
  const [format, setFormat] = useState<ReportFormat>('pdf');
  const [cadence, setCadence] = useState<ScheduleCadence>('weekly');
  const [weekday, setWeekday] = useState(0);
  const [hour, setHour] = useState(8);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(options.audience === 'executive' ? 'Weekly executive summary' : 'Weekly technical report');
    setAsset(assetId ?? '');
    setFormat('pdf');
    setCadence('weekly');
    setWeekday(0);
    setHour(8);
    setError(null);
  }, [open, assetId, options.audience]);

  const submit = async (): Promise<void> => {
    setPending(true);
    setError(null);
    try {
      const s = await api.createReportSchedule({ name: name.trim(), asset_id: asset || null, format, options, cadence, weekday: cadence === 'weekly' ? weekday : null, hour, actor: operator ?? undefined });
      toast.success('Report scheduled', `${scheduleWhen(s)} · first run ${s.next_run_at ? formatDateTime(s.next_run_at) : 'when resumed'}`);
      await invalidate('/api/reports/schedules', '/api/activity');
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  const sections = options.sections.length;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Schedule a report"
      description="VISTA writes the report from the newest finished scan at the chosen time, while it is running. It never starts a scan."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!name.trim()} loading={pending} onClick={() => void submit()}>
            Schedule
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Name">{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} maxLength={120} />}</Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Scan of" hint="Its newest completed or partial scan">
            {(id) => (
              <Select id={id} value={asset} onChange={(e) => setAsset(e.target.value)}>
                <option value="">Any asset (newest scan)</option>
                {(assets.data ?? []).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name !== a.host ? `${a.name} · ${a.host}` : a.host}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Format">
            {(id) => (
              <Select id={id} value={format} onChange={(e) => setFormat(e.target.value as ReportFormat)}>
                {FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f.toUpperCase()}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Repeat">
            {(id) => (
              <Select id={id} value={cadence} onChange={(e) => setCadence(e.target.value as ScheduleCadence)}>
                <option value="weekly">Weekly</option>
                <option value="daily">Daily</option>
              </Select>
            )}
          </Field>
          <div className="grid grid-cols-2 gap-3">
            {cadence === 'weekly' && (
              <Field label="Day">
                {(id) => (
                  <Select id={id} value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
                    {WEEKDAYS.map((d, i) => (
                      <option key={d} value={i}>
                        {d}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            )}
            <Field label="Hour" hint="Local time">
              {(id) => (
                <Select id={id} value={hour} onChange={(e) => setHour(Number(e.target.value))}>
                  {Array.from({ length: 24 }, (_, h) => (
                    <option key={h} value={h}>
                      {String(h).padStart(2, '0')}:00
                    </option>
                  ))}
                </Select>
              )}
            </Field>
          </div>
        </div>
        <p className="rounded-lg border border-line bg-canvas/40 px-3 py-2 text-xs text-ink-muted">
          Uses the current report settings: {options.audience} audience · {sections} of {REPORT_SECTIONS.length} sections{options.redact ? ' · hostnames and IPs redacted' : ''}. A time missed while VISTA was closed is caught up once when it next runs.
        </p>
        {error && (
          <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}

const STATUS_TONE: Record<string, string> = { generated: 'text-ok', skipped: 'text-ink-faint', failed: 'text-bad' };

export function SchedulesPanel({ onNew, live }: { onNew: () => void; live: boolean }): JSX.Element {
  const { operator } = useSession();
  const toast = useToast();
  const query = useReportSchedules();
  const [busy, setBusy] = useState<string | null>(null);
  const [removing, setRemoving] = useState<ReportSchedule | null>(null);
  const rows = query.data?.schedules ?? [];

  const act = async (id: string, work: () => Promise<unknown>, done?: string): Promise<void> => {
    setBusy(id);
    try {
      await work();
      if (done) toast.success(done);
    } catch (err) {
      toast.error('Schedule not updated', errorMessage(err));
    } finally {
      await invalidate('/api/reports/schedules', '/api/activity');
      setBusy(null);
    }
  };

  const cols = 'grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_60px_150px_minmax(0,1.4fr)_160px]';
  return (
    <section className="card mt-5 overflow-hidden px-5" aria-label="Scheduled reports">
      <div className="flex items-center justify-between pt-[11px]">
        <h2 className="flex items-center gap-2 text-[11.5px] font-medium text-ink">
          <CalendarClock className="h-3.5 w-3.5 text-ink-muted" aria-hidden /> Scheduled reports
        </h2>
        <button disabled={!live} onClick={onNew} className="text-[10.5px] text-accent hover:underline disabled:opacity-40" title={live ? undefined : 'Scheduling needs the VISTA backend'}>
          New schedule
        </button>
      </div>
      <div className={cn('hidden pb-[7px] pt-[10px] md:grid', cols)} aria-hidden>
        <span className="th">Name</span>
        <span className="th">Scan of</span>
        <span className="th">Format</span>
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
          No scheduled reports. A schedule writes a report from the newest finished scan, daily or weekly, into VISTA&apos;s reports folder.
        </p>
      ) : (
        <ul>
          {rows.map((s) => (
            <li key={s.id} className={cn('grid items-center gap-y-1 border-t border-line py-[6px] text-[11px] md:min-h-[30px] md:py-0', cols, !s.enabled && 'opacity-60')}>
              <span className="truncate text-ink" title={`${s.options.audience} · ${s.options.sections.length} sections${s.options.redact ? ' · redacted' : ''}`}>
                {s.name}
              </span>
              <span className="truncate text-ink-muted">{s.asset ? s.asset.name : s.asset_id ? 'removed asset' : 'any asset'}</span>
              <span className="font-mono text-[10px] text-ink-muted">{s.format.toUpperCase()}</span>
              <span className="text-ink-muted" title={s.next_run_at ? `Next: ${formatDateTime(s.next_run_at)}` : 'Paused'}>
                {s.enabled ? scheduleWhen(s) : 'Paused'}
              </span>
              <span className="truncate" title={[s.last_detail, s.last_report ? `Saved as ${s.last_report} in the "scheduled" reports folder` : null].filter(Boolean).join(' · ')}>
                {s.last_run_at ? (
                  <>
                    <span className={STATUS_TONE[s.last_status ?? ''] ?? 'text-ink-muted'}>{s.last_status}</span>
                    <span className="text-ink-faint"> · {timeAgo(s.last_run_at)}</span>
                    {s.last_detail && <span className="text-ink-faint"> · {s.last_detail}</span>}
                  </>
                ) : (
                  <span className="text-ink-faint">{s.next_run_at ? `first run ${formatDateTime(s.next_run_at)}` : 'not run yet'}</span>
                )}
              </span>
              <span className="flex justify-end gap-[6px]">
                <IconButton
                  label={s.last_report ? `Save ${s.last_report}` : 'No report file yet'}
                  disabled={!s.last_report || busy === s.id}
                  onClick={() =>
                    void act(s.id, async () => {
                      const r = await api.saveScheduledReport(s.id);
                      if (r.error) throw new Error(r.error);
                      if (r.saved) toast.success('Report saved');
                    })
                  }
                >
                  Save
                </IconButton>
                <IconButton label={`Run ${s.name} now`} disabled={busy === s.id} onClick={() => void act(s.id, () => api.runReportSchedule(s.id, operator ?? undefined), 'Report written')}>
                  Run now
                </IconButton>
                <IconButton
                  label={s.enabled ? `Pause ${s.name}` : `Resume ${s.name}`}
                  disabled={busy === s.id}
                  onClick={() => void act(s.id, () => api.updateReportSchedule(s.id, { enabled: !s.enabled, actor: operator ?? undefined }))}
                >
                  {s.enabled ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                </IconButton>
                <IconButton label={`Remove ${s.name}`} disabled={busy === s.id} onClick={() => setRemoving(s)}>
                  <Trash2 className="h-3 w-3" />
                </IconButton>
              </span>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        onConfirm={() => {
          const s = removing;
          setRemoving(null);
          if (s) void act(s.id, () => api.deleteReportSchedule(s.id, operator ?? undefined), 'Schedule removed');
        }}
        title={`Remove "${removing?.name ?? ''}"?`}
        body="No more reports will be written for it. Reports it already wrote stay in the reports folder."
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
