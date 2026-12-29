import { useState } from 'react';
import { Archive, FolderOpen, RotateCcw } from 'lucide-react';
import { useBackups } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { BACKUP_KIND, backupHealth } from '@/lib/backups';
import { bytes, formatDateTime, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import type { RestorePreview } from '@/lib/types';
import { Button, Card, CardHeader, ConfirmDialog, ErrorState, SkeletonRows, Toggle, useToast } from '@/ui';

const ROWS = [['assets', 'Assets'], ['scans', 'Scans'], ['findings', 'Findings'], ['remediations', 'Fix plans']] as const;

/** Copies of everything VISTA knows, and bringing one back. Folders and files are picked in the system's own dialog. */
export function BackupSection(): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const query = useBackups();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<RestorePreview | null>(null);
  const [all, setAll] = useState(false);

  if (query.error && !query.data) return <Card><ErrorState error={query.error} onRetry={query.refresh} /></Card>;
  if (!query.data) return <Card><SkeletonRows rows={5} /></Card>;

  const b = query.data;
  const health = backupHealth(b);
  const shown = all ? b.backups : b.backups.slice(0, 8);
  const actor = operator ?? undefined;
  const run = async (what: string, act: () => Promise<unknown>): Promise<void> => {
    setBusy(what);
    setError(null);
    try {
      await act();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
      void invalidate('/api/backups', '/api/activity');
    }
  };
  const restore = (): Promise<void> =>
    run('restore', async () => {
      if (!preview) return;
      try {
        const { safety } = await api.restoreBackup(preview.id);
        // The new backend says in its own list whether the swap worked.
        const after = await api.backups();
        if (after.error) throw new Error(after.error);
        toast.success('Backup restored', `What you had before is saved as ${safety}`);
      } finally {
        setPreview(null);
      }
    });

  return (
    <Card>
      <CardHeader
        title="Backups"
        subtitle="Scans, findings, fix plans, reports and settings in one file"
        icon={<Archive className="h-4 w-4" />}
        actions={
          <Button size="sm" variant="primary" disabled={busy !== null} loading={busy === 'create'} onClick={() => void run('create', async () => toast.success('Backup made', (await api.createBackup(actor)).name))}>
            Back up now
          </Button>
        }
      />
      <div className="space-y-4 p-5">
        <p className={`rounded-lg border px-3 py-2 text-xs leading-relaxed ${health.ok ? 'border-line bg-canvas/40 text-ink-muted' : 'border-warn/30 bg-warn/10 text-ink'}`} role="status">
          {health.text}
        </p>
        {error && <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">{error}</p>}

        <section className="space-y-2 rounded-xl border border-line bg-canvas/40 p-4" aria-label="Backup folder">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[13px] font-semibold text-ink">Folder</h3>
            <div className="flex gap-2">
              {!b.is_default && (
                <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => void run('folder', () => api.chooseBackupFolder(true))}>
                  Use the standard folder
                </Button>
              )}
              <Button size="sm" icon={<FolderOpen className="h-3.5 w-3.5" />} disabled={busy !== null} loading={busy === 'folder'} onClick={() => void run('folder', () => api.chooseBackupFolder())}>
                Choose folder
              </Button>
            </div>
          </div>
          <p className="break-all font-mono text-2xs text-ink-muted">{b.folder}</p>
          {b.same_drive && (
            <p className="text-xs leading-relaxed text-ink-muted">
              This is on the same drive as VISTA, so a disk failure could take both. A USB drive, or a folder that is copied online, is safer.
            </p>
          )}
        </section>

        <Toggle checked={b.auto} onChange={(v) => void run('auto', () => api.saveBackupSettings({ auto: v, actor }))} label="Back up every day" description="While VISTA is running. Backups you make yourself are never removed." />
        <label className="flex items-center gap-3 text-xs text-ink-muted">
          Automatic backups to keep
          <select
            value={b.keep}
            disabled={!b.auto || busy !== null}
            onChange={(e) => void run('keep', () => api.saveBackupSettings({ keep: Number(e.target.value), actor }))}
            className="rounded-lg border border-line bg-canvas px-2 py-1 text-xs text-ink disabled:opacity-50"
          >
            {[...new Set([3, 7, 14, 30, 90, b.keep])].sort((x, y) => x - y).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>

        <section className="overflow-hidden rounded-xl border border-line" aria-label="Your backups">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/40 px-4 py-2.5">
            <h3 className="text-[13px] font-semibold text-ink">Your backups</h3>
            <Button size="sm" disabled={busy !== null} loading={busy === 'open'} onClick={() => void run('open', async () => setPreview(await api.openBackup()))}>
              Restore from a file
            </Button>
          </div>
          {b.backups.length === 0 ? (
            <p className="px-4 py-5 text-xs text-ink-muted">No backups in this folder yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {shown.map((x) => (
                <li key={x.name} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="text-xs text-ink" title={x.name}>{formatDateTime(x.created_at)} · {timeAgo(x.created_at)}</p>
                    <p className="text-2xs text-ink-muted">{BACKUP_KIND[x.kind]} · {bytes(x.size)}{x.this_computer ? '' : ' · from another VISTA'}</p>
                  </div>
                  <Button size="sm" variant="ghost" icon={<RotateCcw className="h-3.5 w-3.5" />} aria-label={`Restore the backup from ${formatDateTime(x.created_at)}`} disabled={busy !== null} loading={busy === x.name} onClick={() => void run(x.name, async () => setPreview(await api.prepareRestore(x.name)))}>
                    Restore
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {b.backups.length > shown.length && (
            <button type="button" className="w-full border-t border-line px-4 py-2 text-xs text-ink-muted hover:text-ink" onClick={() => setAll(true)}>
              Show all {b.backups.length}
            </button>
          )}
        </section>

        <p className="text-xs leading-relaxed text-ink-muted">
          <span className="text-ink">Backups are not encrypted.</span> They list your weaknesses, so keep them somewhere only you can open. Access keys are left out. They stay in this file, which you should keep a copy of separately:
          <span className="block break-all font-mono text-2xs text-ink-faint">{b.keys_file}</span>
        </p>
      </div>

      <ConfirmDialog
        open={preview !== null}
        onClose={() => setPreview(null)}
        onConfirm={() => void restore()}
        loading={busy === 'restore'}
        title="Restore this backup?"
        confirmLabel="Restore"
        body={
          preview && (
            <div className="space-y-3">
              <p>
                Made {formatDateTime(preview.created_at)}{preview.version ? ` with VISTA ${preview.version}` : ''}. The file was checked and is complete.
              </p>
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-ink-faint">
                    <th className="py-1 font-medium">What</th>
                    <th className="py-1 text-right font-medium">Now</th>
                    <th className="py-1 text-right font-medium">After restoring</th>
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map(([key, label]) => (
                    <tr key={key} className="border-t border-line">
                      <td className="py-1">{label}</td>
                      <td className="py-1 text-right tabular-nums">{preview.current[key] ?? 0}</td>
                      <td className="py-1 text-right tabular-nums text-ink">{preview.counts[key] ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <ul className="list-disc space-y-1 pl-4">
                <li>What you have now is backed up first, so you can go back.</li>
                <li>Permission to scan returns to what it was then. Check it under Assets.</li>
                {preview.paused > 0 && <li>{preview.paused === 1 ? 'One scheduled scan comes' : `${preview.paused} scheduled scans come`} back paused until you confirm permission again.</li>}
                <li>Scanner locations stay as they are on this computer.</li>
              </ul>
            </div>
          )
        }
      />
    </Card>
  );
}
