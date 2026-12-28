import { useEffect, useState } from 'react';
import { Ticket as TicketIcon } from 'lucide-react';
import { useTicketSettings } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { invalidate } from '@/lib/query';
import type { TicketService, TicketSettings } from '@/lib/types';
import { Button, Card, CardHeader, ErrorState, Field, Input, SkeletonRows, Toggle, useToast } from '@/ui';

type Form = TicketSettings['settings'];

/** Where tickets go. The access keys are set in .env; only whether they are there is shown. */
export function TicketSection(): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const query = useTicketSettings();
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (query.data) setForm(query.data.settings);
  }, [query.data]);

  if (query.error) return <Card><ErrorState error={query.error} onRetry={query.refresh} /></Card>;
  if (!query.data || !form) return <Card><SkeletonRows rows={5} /></Card>;

  const { settings: saved, providers, pulls, expected_path } = query.data;
  const dirty = (Object.keys(form) as (keyof Form)[]).some((k) => form[k] !== saved[k]);
  const run = async (what: string, act: () => Promise<void>): Promise<void> => {
    setBusy(what);
    setError(null);
    try {
      await act();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };
  const save = (): Promise<void> =>
    run('save', async () => {
      await api.saveTicketSettings({ ...form, actor: operator ?? undefined });
      await invalidate('/api/settings/tickets', '/api/activity');
      toast.success('Ticket settings saved');
    });
  const test = (id: TicketService): Promise<void> => run(id, async () => toast.success('Connection works', (await api.testTickets(id)).message));

  const text = (name: Exclude<keyof Form, 'retest' | 'pulls'>, label: string, placeholder: string): JSX.Element => (
    <Field label={label}>{(id) => <Input id={id} value={form[name]} placeholder={placeholder} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />}</Field>
  );
  const provider = (id: TicketService, keys: string, about: string, fields: JSX.Element): JSX.Element => {
    const p = providers.find((x) => x.id === id);
    return (
      <section className="space-y-3 rounded-xl border border-line bg-canvas/40 p-4" aria-label={p?.name}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[13px] font-semibold text-ink">{p?.name}</h3>
          <Button size="sm" disabled={Boolean(p?.problem) || dirty || busy !== null} loading={busy === id} onClick={() => void test(id)}>
            Test connection
          </Button>
        </div>
        {fields}
        <p className="text-xs leading-relaxed text-ink-muted">
          {p?.problem ? <span className="text-ink">Not ready: {p.problem}. </span> : <span className="text-ink">Ready. </span>}
          Access key: <span className="break-all font-mono text-2xs">{keys}</span>. {about}
        </p>
      </section>
    );
  };

  return (
    <Card>
      <CardHeader title="Tickets" subtitle="Hand a fix to the person who does the work" icon={<TicketIcon className="h-4 w-4" />} />
      <div className="space-y-4 p-5">
        <p className="text-xs leading-relaxed text-ink-muted">
          A ticket names a weakness and where it is, and it leaves this computer. You read the text first, every time. Access keys belong in this file, never here:
          <span className="block break-all font-mono text-2xs text-ink-faint">{expected_path}</span>
        </p>
        {provider('github', 'VISTA_GITHUB_TOKEN', 'Use a fine-grained key for this one repository that may read and write issues. Public repositories are refused.', text('github_repo', 'Private repository', 'owner/repository'))}
        {provider(
          'jira',
          'VISTA_JIRA_EMAIL, VISTA_JIRA_TOKEN',
          'Jira Cloud only. VISTA cannot see who has access to the project, so check that yourself.',
          <div className="grid gap-3 sm:grid-cols-3">
            {text('jira_site', 'Site', 'yourteam.atlassian.net')}
            {text('jira_project', 'Project key', 'SEC')}
            {text('jira_type', 'Issue type', 'Task')}
          </div>,
        )}
        <section className="space-y-3 rounded-xl border border-line bg-canvas/40 p-4" aria-label="Pull requests">
          <Toggle checked={form.pulls} onChange={(v) => setForm({ ...form, pulls: v })} label="Fix pull requests" description="For a weak package in requirements.txt or package-lock.json, VISTA prepares the update and opens a pull request after you approve the exact change. It never merges." />
          <p className="text-xs leading-relaxed text-ink-muted">
            {pulls.key_problem ? <span className="text-ink">Key not ready: {pulls.key_problem}. </span> : <span className="text-ink">Key found. </span>}
            Access key: <span className="break-all font-mono text-2xs">{pulls.variable}</span>. Use a separate fine-grained key that may read and write contents and pull requests, only in the repositories you want fixed.
          </p>
        </section>
        <Toggle checked={form.retest} onChange={(v) => setForm({ ...form, retest: v })} label="Test again when a ticket is closed or a pull request is merged" description="VISTA looks every 15 minutes while it runs. The scanner that found it runs against the target again, if the target is still authorized." />
        {error && <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">{error}</p>}
      </div>
      <div className="flex justify-end border-t border-line px-5 py-3">
        <Button variant="primary" disabled={!dirty || busy !== null} loading={busy === 'save'} onClick={() => void save()}>
          Save
        </Button>
      </div>
    </Card>
  );
}
