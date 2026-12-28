import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, RefreshCw, Ticket as TicketIcon } from 'lucide-react';
import { useTicketSettings } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { formatDateTime, plural, timeAgo } from '@/lib/format';
import { invalidate } from '@/lib/query';
import { ticketOutcome } from '@/lib/tickets';
import type { Finding, Ticket, TicketService } from '@/lib/types';
import { Badge, Button, Field, Input, Modal, Segmented, Textarea, useToast } from '@/ui';

const NAME: Record<Ticket['provider'], string> = { github: 'GitHub', jira: 'Jira', pull: 'Pull request' };
const refresh = (): Promise<unknown> => invalidate('/api/findings', '/api/activity');

export function TicketCard({ finding: f, tickets }: { finding: Finding; tickets?: Ticket[] }): JSX.Element | null {
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  if (!tickets?.length) return null;
  const check = async (t: Ticket): Promise<void> => {
    setBusy(t.id);
    try {
      await api.checkTicket(t.id);
    } catch (err) {
      toast.error(t.provider === 'pull' ? 'Could not check the pull request' : 'Could not check the ticket', errorMessage(err));
    } finally {
      await refresh();
      setBusy(null);
    }
  };
  return (
    <section className="divide-y divide-line rounded-xl border border-line bg-canvas/40" aria-label="Tickets">
      {tickets.map((t, i) => {
        const outcome = ticketOutcome(t, f.verify_status);
        return (
          <div key={t.id} className="flex flex-wrap items-start justify-between gap-3 p-4">
            <div className="min-w-0 flex-1 basis-64">
              <h3 className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
                <a href={t.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 break-all text-accent hover:underline">
                  {NAME[t.provider]} {t.name}
                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden />
                </a>
                {/* only the newest ticket can speak for the latest re-test */}
                <Badge tone={i ? 'neutral' : outcome.tone}>{i ? (t.state === 'open' ? 'Open' : 'Closed') : outcome.text}</Badge>
              </h3>
              <p className="mt-1.5 text-xs text-ink-faint">
                {t.created_by}, {formatDateTime(t.created_at)}
                {t.findings > 1 && ` · covers ${plural(t.findings, 'finding')}`}
                {t.checked_at && ` · checked ${timeAgo(t.checked_at)}`}
              </p>
              {t.waiting && <p className="mt-1.5 text-xs text-ink-muted">Bring the project folder on this computer up to date (git pull). VISTA then tests again by itself.</p>}
              {t.problem && <p className="mt-1.5 text-xs text-bad">{t.problem}</p>}
            </div>
            <Button size="sm" icon={<RefreshCw className="h-3.5 w-3.5" />} loading={busy === t.id} disabled={busy !== null} onClick={() => void check(t)}>
              Check now
            </Button>
          </div>
        );
      })}
    </section>
  );
}

export function TicketButton({ onClick }: { onClick: () => void }): JSX.Element {
  return (
    <Button size="sm" icon={<TicketIcon className="h-3.5 w-3.5" />} onClick={onClick}>
      Create ticket
    </Button>
  );
}

/** Shows the exact text before anything leaves this computer. */
export function TicketDialog({ finding: f, others, open, onClose }: { finding: Finding; others: Finding[]; open: boolean; onClose: () => void }): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const settings = useTicketSettings();
  const ready = (settings.data?.providers ?? []).filter((p) => !p.problem);
  const [chosen, setChosen] = useState<TicketService | null>(null);
  const [together, setTogether] = useState(false);
  const [actor, setActor] = useState('');
  const [text, setText] = useState<{ title: string; body: string } | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const place = ready.find((p) => p.id === chosen) ?? ready[0];
  const ids = [f.id, ...(together ? others.slice(0, 49).map((o) => o.id) : [])];

  useEffect(() => {
    if (!open) return;
    setTogether(false);
    setActor(operator ?? '');
    // Only when it opens: a background refresh must not clear what was typed.
  }, [open, f.id]);

  useEffect(() => {
    if (!open) return;
    let current = true;
    setText(null);
    setError(null);
    api.draftTicket(ids).then((d) => current && setText(d), (err) => current && setError(errorMessage(err)));
    return () => {
      current = false;
    };
  }, [open, f.id, together]);

  const create = async (): Promise<void> => {
    if (!place || !text) return;
    setPending(true);
    setError(null);
    try {
      const t = await api.createTicket({ finding_ids: ids, provider: place.id, title: text.title.trim(), body: text.body.trim(), actor: actor.trim() });
      toast.success(`Ticket ${t.name} created`);
      await refresh();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  const noneReady = settings.data && !place;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create a ticket"
      description={place ? `This text is sent to ${place.name}, ${place.place}. Everyone who can see that ${place.id === 'jira' ? 'project' : 'repository'} can read it.` : undefined}
      width="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!place || !text?.title.trim() || !text.body.trim() || !actor.trim()} loading={pending} onClick={() => void create()}>
            Create ticket
          </Button>
        </>
      }
    >
      {settings.error ? (
        <p className="text-xs text-bad">{errorMessage(settings.error)}</p>
      ) : noneReady ? (
        <p className="text-[13px] leading-relaxed text-ink-muted">
          GitHub or Jira is not set up yet.{' '}
          <Link to="/settings/tickets" className="text-accent hover:underline">
            Open ticket settings
          </Link>
        </p>
      ) : (
        <div className="space-y-4">
          {ready.length > 1 && place && <Segmented label="Where" value={place.id} onChange={setChosen} options={ready.map((p) => ({ value: p.id, label: p.name }))} />}
          {others.length > 0 && (
            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-ink-muted">
              <input type="checkbox" className="mt-0.5 accent-[rgb(var(--c-accent))]" checked={together} onChange={(e) => setTogether(e.target.checked)} />
              Also cover {plural(Math.min(others.length, 49), 'other finding')} that the same fix clears. This writes the text again.
            </label>
          )}
          <Field label="Title">{(id) => <Input id={id} maxLength={200} disabled={!text} value={text?.title ?? ''} onChange={(e) => text && setText({ ...text, title: e.target.value })} />}</Field>
          <Field label="Text" hint="Raw scanner output is left out. Remove anything the reader should not see.">
            {(id) => <Textarea id={id} rows={12} maxLength={20000} disabled={!text} value={text?.body ?? ''} onChange={(e) => text && setText({ ...text, body: e.target.value })} />}
          </Field>
          <Field label="Created by">{(id) => <Input id={id} maxLength={120} value={actor} onChange={(e) => setActor(e.target.value)} />}</Field>
          {error && (
            <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </Modal>
  );
}
