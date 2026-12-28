import { useEffect, useState } from 'react';
import { BellRing, Send } from 'lucide-react';
import { useNotificationSettings } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { invalidate } from '@/lib/query';
import type { NotificationSettings } from '@/lib/types';
import { Button, Card, CardHeader, ErrorState, SkeletonRows, Toggle, useToast } from '@/ui';

type Form = NotificationSettings['settings'];
const SEVERITIES: Form['min_severity'][] = ['critical', 'high', 'medium', 'low', 'info'];

/** Webhook notifications. The URL is a credential: it is set in .env and only its presence is shown. */
export function NotificationSection(): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const query = useNotificationSettings();
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState<'save' | 'test' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query.data) setForm(query.data.settings);
  }, [query.data]);

  if (query.error) return <Card><ErrorState error={query.error} onRetry={query.refresh} /></Card>;
  if (!query.data || !form) return <Card><SkeletonRows rows={4} /></Card>;

  const { webhook, settings: saved } = query.data;
  const dirty = (Object.keys(form) as (keyof Form)[]).some((k) => form[k] !== saved[k]);

  const run = async (what: 'save' | 'test'): Promise<void> => {
    setBusy(what);
    setError(null);
    try {
      if (what === 'save') {
        await api.saveNotificationSettings({ ...form, actor: operator ?? undefined });
        await invalidate('/api/settings/notifications', '/api/activity');
        toast.success('Notification settings saved');
      } else {
        await api.testNotification(operator ?? undefined);
        await invalidate('/api/activity');
        toast.success('Test message sent', 'Check the channel your webhook posts to.');
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card>
      <CardHeader title="Webhook notifications" subtitle="Slack, Discord or any service that accepts a JSON POST" icon={<BellRing className="h-4 w-4" />} />
      <div className="space-y-4 p-5">
        <div className="rounded-xl border border-line bg-canvas/40 p-4 text-xs leading-relaxed text-ink-muted">
          {webhook.configured ? (
            <p className="text-ink">A webhook URL is configured.</p>
          ) : (
            <p className="text-ink">
              {webhook.problem} <span className="block break-all font-mono text-2xs text-ink-faint">{webhook.expected_path}</span>
            </p>
          )}
          <p className="mt-2">
            Messages leave this machine. They contain the target address, finding counts by severity, report names, unchecked areas and ports, and CVE numbers, never finding details or the report itself.
          </p>
        </div>
        <Toggle checked={form.enabled} disabled={!webhook.configured && !form.enabled} onChange={(v) => setForm({ ...form, enabled: v })} label="Send notifications" />
        <Toggle checked={form.new_findings} onChange={(v) => setForm({ ...form, new_findings: v })} label="New findings" description="When a re-scan finds something the previous scan did not." />
        <label className="flex items-center gap-3 text-xs text-ink-muted">
          Lowest severity that sends a message
          <select
            value={form.min_severity}
            disabled={!form.new_findings}
            onChange={(e) => setForm({ ...form, min_severity: e.target.value as Form['min_severity'] })}
            className="rounded-lg border border-line bg-canvas px-2 py-1 text-xs text-ink disabled:opacity-50"
          >
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <Toggle checked={form.reports} onChange={(v) => setForm({ ...form, reports: v })} label="Scheduled reports" description="When a scheduled report is ready or fails." />
        <Toggle checked={form.blind_spots} onChange={(v) => setForm({ ...form, blind_spots: v })} label="Blind spots" description="When an asset or area passes 30 days without a scan, or something that was checked no longer is. Sent once per change." />
        <Toggle checked={form.accepted_risks} onChange={(v) => setForm({ ...form, accepted_risks: v })} label="Accepted risks" description="When an accepted risk reaches its end date, or a finding you decided on gets worse. Sent once." />
        <Toggle checked={form.threats} onChange={(v) => setForm({ ...form, threats: v })} label="Threat watch" description="When a flaw you already have starts being attacked, or is likely to be soon. Names the CVE and the target." />
        {error && <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">{error}</p>}
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
        <Button icon={<Send className="h-3.5 w-3.5" />} disabled={!webhook.configured || busy !== null} loading={busy === 'test'} onClick={() => void run('test')}>
          Send test
        </Button>
        <Button variant="primary" disabled={!dirty || busy !== null} loading={busy === 'save'} onClick={() => void run('save')}>
          Save
        </Button>
      </div>
    </Card>
  );
}
