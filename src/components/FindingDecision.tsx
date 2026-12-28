import { useEffect, useState } from 'react';
import { Ban, Flag } from 'lucide-react';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { formatDateTime, lastDay, plural } from '@/lib/format';
import { invalidate } from '@/lib/query';
import type { Decision, Finding } from '@/lib/types';
import { Button, Field, Input, Modal, Textarea, useToast } from '@/ui';

const LABEL: Record<Decision['kind'], string> = { accepted: 'Accepted risk', false_alarm: 'False alarm' };
const END: Record<NonNullable<Decision['end_reason']>, string> = { expired: 'its end date passed', worse: 'the finding got worse', withdrawn: 'opened again', replaced: 'replaced' };
const PERIODS = [30, 90, 180];
const MAX_DAYS = 365;

/** A day on this computer's calendar, as the date field and the backend write it. */
export function dayFromNow(days: number, now = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
}

const refresh = (): Promise<unknown> => invalidate('/api/findings', '/api/scans', '/api/dashboard', '/api/activity');

/** The two ways to take a finding off the to-do lists without fixing it. */
export function DecisionButtons({ onChoose }: { onChoose: (kind: Decision['kind']) => void }): JSX.Element {
  return (
    <>
      <Button size="sm" icon={<Flag className="h-3.5 w-3.5" />} onClick={() => onChoose('accepted')}>
        Accept risk
      </Button>
      <Button size="sm" icon={<Ban className="h-3.5 w-3.5" />} onClick={() => onChoose('false_alarm')}>
        False alarm
      </Button>
    </>
  );
}

/** What was decided, by whom and why, with the way back. */
export function DecisionCard({ finding: f, history, onChange }: { finding: Finding; history?: Decision[]; onChange: (kind: Decision['kind']) => void }): JSX.Element | null {
  const toast = useToast();
  const { operator } = useSession();
  const [pending, setPending] = useState(false);
  const d = f.decision;
  const past = (history ?? []).filter((h) => h.ended_at);
  if (!d && !past.length) return null;

  const reopen = async (): Promise<void> => {
    setPending(true);
    try {
      await api.withdrawDecision([f.id], operator || 'Operator');
      toast.success('Finding is open again', f.title);
      await refresh();
    } catch (err) {
      toast.error('Could not open it again', errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="rounded-xl border border-line bg-canvas/40 p-4" aria-label="Decision">
      {d && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 basis-64">
            <h3 className="text-sm font-semibold text-ink">
              {LABEL[d.kind]}
              {d.expires_at && ` until ${lastDay(d)}`}
            </h3>
            <p className="mt-1.5 whitespace-pre-line break-words text-[13px] leading-relaxed text-ink">{d.reason}</p>
            <p className="mt-1.5 text-xs text-ink-faint">
              {d.decided_by}, {formatDateTime(d.decided_at)}
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => onChange(d.kind)}>
              Change
            </Button>
            <Button size="sm" variant="ghost" loading={pending} onClick={() => void reopen()}>
              Open again
            </Button>
          </div>
        </div>
      )}
      {past.length > 0 && (
        <details className={d ? 'mt-3 border-t border-line pt-3' : undefined}>
          <summary className="cursor-pointer text-xs text-ink-muted hover:text-ink">{plural(past.length, 'earlier decision')}</summary>
          <ul className="mt-2 space-y-2 text-xs text-ink-muted">
            {past.map((h) => (
              <li key={h.id} className="break-words">
                <span className="text-ink">{LABEL[h.kind]}</span> by {h.decided_by}, {formatDateTime(h.decided_at)}: {h.reason}
                <span className="block text-ink-faint">
                  Ended {formatDateTime(h.ended_at)}: {h.end_reason ? END[h.end_reason] : 'ended'}
                  {h.ended_by ? ` by ${h.ended_by}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

/** Asks for the reason, who decided and, for a risk, until when. `others` are the
 * findings the same fix would clear; they are included only if asked. */
export function DecisionDialog({ finding: f, kind, others, onClose }: { finding: Finding; kind: Decision['kind'] | null; others: Finding[]; onClose: () => void }): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  // Kept while the dialog closes, so its text does not change on the way out.
  const [shown, setShown] = useState<Decision['kind']>('accepted');
  const [reason, setReason] = useState('');
  const [actor, setActor] = useState('');
  const [until, setUntil] = useState('');
  const [together, setTogether] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!kind) return;
    setShown(kind);
    setReason(f.decision?.kind === kind ? f.decision.reason : '');
    setActor(operator ?? '');
    const ends = f.decision?.kind === kind ? f.decision.expires_at : null;
    setUntil(ends ? dayFromNow(0, new Date(new Date(ends).getTime() - 1000)) : dayFromNow(PERIODS[0]));
    setTogether(false);
    setError(null);
    // Only when it opens: a background refresh must not clear what was typed.
  }, [kind, f.id]);

  const risk = shown === 'accepted';
  const dateValid = !risk || (until >= dayFromNow(0) && until <= dayFromNow(MAX_DAYS));
  const valid = reason.trim() && actor.trim() && dateValid;

  const save = async (): Promise<void> => {
    setPending(true);
    setError(null);
    try {
      const ids = [f.id, ...(together ? others.map((o) => o.id) : [])];
      await api.decide({ finding_ids: ids, kind: shown, reason: reason.trim(), actor: actor.trim(), ...(risk ? { until } : {}) });
      toast.success(risk ? 'Risk accepted' : 'Marked as a false alarm', ids.length > 1 ? plural(ids.length, 'finding') : f.title);
      await refresh();
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open={kind !== null}
      onClose={onClose}
      title={risk ? 'Accept this risk' : 'Mark as a false alarm'}
      description={
        risk
          ? 'It leaves the to-do lists until the end date, or until a scan finds it more severe. It still counts in the security score.'
          : 'It leaves the to-do lists and stops counting in the security score. It opens again if a scan finds it more severe.'
      }
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!valid} loading={pending} onClick={() => void save()}>
            {risk ? 'Accept risk' : 'Mark false alarm'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="break-words text-[13px] font-medium text-ink">
          {f.title} <span className="font-normal text-ink-muted">on {f.target}</span>
        </p>
        <Field label="Reason" hint="Shown in reports">
          {(id) => <Textarea id={id} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} placeholder={risk ? 'Only reachable over the VPN; patch planned for March' : 'The scanner matched a test page'} />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          {risk && (
            <Field label="Last day" error={until && !dateValid ? 'Choose a day within one year from today' : null}>
              {(id) => (
                <>
                  <Input id={id} type="date" value={until} min={dayFromNow(0)} max={dayFromNow(MAX_DAYS)} onChange={(e) => setUntil(e.target.value)} />
                  <div className="mt-2 flex gap-1.5">
                    {PERIODS.map((n) => (
                      <Button key={n} size="sm" variant={until === dayFromNow(n) ? 'primary' : 'ghost'} aria-pressed={until === dayFromNow(n)} onClick={() => setUntil(dayFromNow(n))}>
                        {n} days
                      </Button>
                    ))}
                  </div>
                </>
              )}
            </Field>
          )}
          <Field label="Decided by">{(id) => <Input id={id} value={actor} onChange={(e) => setActor(e.target.value)} maxLength={120} />}</Field>
        </div>
        {others.length > 0 && (
          <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-relaxed text-ink">
            <input type="checkbox" checked={together} onChange={(e) => setTogether(e.target.checked)} className="mt-1 accent-accent" />
            Also decide this for {plural(others.length, 'other finding')} the same fix would clear on this target
          </label>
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
