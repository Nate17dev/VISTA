import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitPullRequest } from 'lucide-react';
import { useTicketSettings } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { cn, plural } from '@/lib/format';
import { invalidate } from '@/lib/query';
import type { Finding, PullChange, PullSuggestion } from '@/lib/types';
import { Button, Field, Input, Modal, Textarea, useToast } from '@/ui';

/** A weak package in a file VISTA can edit, with a fixed version. */
export const canUpdate = (f: Finding): boolean =>
  f.scanner === 'trivy' && / in (?:\S*\/)?(?:requirements\.txt|package-lock\.json) is affected by /.test(f.description.split('\n')[0] ?? '') && !f.remediation?.startsWith('No fixed version');

export function PullButton({ onClick }: { onClick: () => void }): JSX.Element {
  return (
    <Button size="sm" icon={<GitPullRequest className="h-3.5 w-3.5" />} onClick={onClick}>
      Fix by pull request
    </Button>
  );
}

const lineTone = (line: string): string => (/^(\+\+\+|---|@@)/.test(line) ? 'text-ink-faint' : line.startsWith('+') ? 'bg-ok/10 text-ok' : line.startsWith('-') ? 'bg-bad/10 text-bad' : 'text-ink-muted');

/** First the repository, then the exact change. Nothing is written to GitHub before the last button. */
export function PullDialog({ finding: f, others, open, onClose }: { finding: Finding; others: Finding[]; open: boolean; onClose: () => void }): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const settings = useTicketSettings();
  const [start, setStart] = useState<PullSuggestion | null>(null);
  const [repo, setRepo] = useState('');
  const [change, setChange] = useState<PullChange | null>(null);
  const [text, setText] = useState({ title: '', body: '' });
  const [actor, setActor] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ids = [f.id, ...others.slice(0, 49).map((o) => o.id)];
  const problem = settings.data?.pulls.problem ?? null;

  useEffect(() => {
    if (!open) return;
    let current = true;
    setStart(null);
    setChange(null);
    setError(null);
    setPending(false);
    setActor(operator ?? '');
    api.suggestPull(ids).then(
      (s) => {
        if (!current) return;
        setStart(s);
        setRepo(s.repo ?? '');
      },
      (err) => current && setError(errorMessage(err)),
    );
    return () => {
      current = false;
    };
    // Only when it opens: a background refresh must not start over.
  }, [open, f.id]);

  const run = async (act: () => Promise<void>): Promise<void> => {
    setPending(true);
    setError(null);
    try {
      await act();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };
  const prepare = (): Promise<void> =>
    run(async () => {
      const c = await api.preparePull(ids, repo.trim());
      setChange(c);
      setText({ title: c.title, body: c.body });
    });
  const create = (): Promise<void> =>
    run(async () => {
      if (!change) return;
      const t = await api.createPull({ id: change.id, title: text.title.trim(), body: text.body.trim(), actor: actor.trim() });
      toast.success(`Pull request ${t.name} created`);
      await invalidate('/api/findings', '/api/activity');
      onClose();
    });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={change ? `Update ${change.package} to ${change.version}` : 'Fix by pull request'}
      description={change ? `One commit on a new branch of ${change.repo}, proposed for ${change.base}. Someone still has to merge it.` : 'VISTA reads the file from GitHub and shows you the change. Nothing is written there yet.'}
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={change ? () => setChange(null) : onClose}>
            {change ? 'Back' : 'Cancel'}
          </Button>
          {change ? (
            <Button variant="primary" disabled={!text.title.trim() || !text.body.trim() || !actor.trim()} loading={pending} onClick={() => void create()}>
              Create pull request
            </Button>
          ) : (
            <Button variant="primary" disabled={Boolean(problem) || !settings.data || !start || !repo.trim()} loading={pending} onClick={() => void prepare()}>
              Show the change
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4">
        {problem ? (
          <p className="text-[13px] leading-relaxed text-ink-muted">
            Pull requests are not set up: {problem}.{' '}
            <Link to="/settings/tickets" className="text-accent hover:underline">
              Open settings
            </Link>
          </p>
        ) : change ? (
          <>
            {change.public && <p className="rounded-lg border border-warn/40 bg-warn/10 px-3 py-2 text-xs text-ink">This repository is public, so everyone can read this pull request.</p>}
            <section aria-label="The change">
              {change.diff && (
                <pre className="max-h-56 overflow-auto rounded-lg border border-line bg-canvas p-3 font-mono text-2xs leading-5">
                  {change.diff.split('\n').map((line, i) => (
                    <span key={i} className={cn('block w-max min-w-full px-1', lineTone(line))}>
                      {line || ' '}
                    </span>
                  ))}
                </pre>
              )}
              {change.also.length > 0 && (
                <details className="mt-2" open={change.also.length <= 6}>
                  <summary className="cursor-pointer text-xs text-ink-muted hover:text-ink">{plural(change.also.length, 'package version')} changed in the lock file</summary>
                  <ul className="mt-1.5 max-h-40 space-y-0.5 overflow-y-auto font-mono text-2xs text-ink-muted">
                    {change.also.map((a, i) => (
                      <li key={i} className="break-all">{a}</li>
                    ))}
                  </ul>
                </details>
              )}
              <p className="mt-2 text-xs text-ink-faint">Clears {plural(change.findings, 'finding')}. VISTA has not run your project's own tests.</p>
            </section>
            <Field label="Title">{(id) => <Input id={id} maxLength={200} value={text.title} onChange={(e) => setText({ ...text, title: e.target.value })} />}</Field>
            <Field label="Text">{(id) => <Textarea id={id} rows={7} maxLength={20000} value={text.body} onChange={(e) => setText({ ...text, body: e.target.value })} />}</Field>
            <Field label="Approved by">{(id) => <Input id={id} maxLength={120} value={actor} onChange={(e) => setActor(e.target.value)} />}</Field>
          </>
        ) : start ? (
          <>
            <p className="break-words text-[13px] leading-relaxed text-ink">
              Update {start.package} from {start.installed.join(', ')} to {start.version} in <span className="break-all font-mono text-xs">{start.file}</span>
              {others.length > 0 && `. This clears ${plural(ids.length, 'finding')}`}.
            </p>
            <Field label="Repository" hint={start.file.endsWith('package-lock.json') ? 'npm on this computer works out the new lock file and asks its package registry. This can take a minute.' : undefined}>
              {(id) => <Input id={id} placeholder="owner/repository" value={repo} onChange={(e) => setRepo(e.target.value)} />}
            </Field>
          </>
        ) : (
          !error && <p className="text-xs text-ink-muted">Reading the finding…</p>
        )}
        {error && (
          <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
