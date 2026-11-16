import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import type { PlanStep, Remediation, RemediationPlan } from '@/lib/types';
import { Button, Field, Input, Modal, Select, Textarea, Toggle, useToast } from '@/ui';

type Editable = Pick<
  RemediationPlan,
  'title' | 'explanation' | 'steps' | 'config_snippet' | 'verification' | 'risk_of_change' | 'rollback' | 'estimated_effort' | 'requires_downtime' | 'side_effects'
>;

const pick = (p: RemediationPlan): Editable => ({
  title: p.title,
  explanation: p.explanation,
  steps: p.steps.map((s) => ({ ...s })),
  config_snippet: p.config_snippet,
  verification: p.verification,
  risk_of_change: p.risk_of_change,
  rollback: p.rollback,
  estimated_effort: p.estimated_effort,
  requires_downtime: p.requires_downtime,
  side_effects: p.side_effects ?? '',
});

/** Only the fields a person actually changed are sent; the backend re-validates the whole plan. */
export function changedFields(before: Editable, after: Editable): Partial<RemediationPlan> {
  const out: Partial<RemediationPlan> = {};
  for (const key of Object.keys(after) as (keyof Editable)[]) {
    if (JSON.stringify(before[key] ?? null) !== JSON.stringify(after[key] ?? null)) (out as Record<string, unknown>)[key] = after[key];
  }
  return out;
}

/**
 * Modify: a person edits the AI recommendation before approving it. The
 * backend keeps the AI's original, re-checks the edited commands for
 * dangerous operations, and records who changed what.
 */
export function PlanEditor({ remediation, open, onClose, onSaved }: { remediation: Remediation; open: boolean; onClose: () => void; onSaved: () => Promise<unknown> }): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const [form, setForm] = useState<Editable>(() => pick(remediation.plan));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(pick(remediation.plan));
      setError(null);
    }
  }, [open, remediation.plan]);

  const set = <K extends keyof Editable>(key: K, value: Editable[K]): void => setForm((f) => ({ ...f, [key]: value }));
  const setStep = (i: number, patch: Partial<PlanStep>): void => set('steps', form.steps.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const changes = changedFields(pick(remediation.plan), {
    ...form,
    steps: form.steps.map((s) => ({ ...s, command: s.command?.trim() ? s.command : null })),
    config_snippet: form.config_snippet?.trim() ? form.config_snippet : null,
  });
  const valid = form.title.trim() && form.explanation.trim() && form.steps.length > 0 && form.steps.every((s) => s.title.trim());

  const save = async (): Promise<void> => {
    setPending(true);
    setError(null);
    try {
      await api.modifyRemediation(remediation.id, changes, operator ?? 'operator');
      await onSaved();
      toast.success('Plan updated', 'It was re-checked for dangerous commands. Review it before approving.');
      onClose();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={pending ? () => undefined : onClose}
      width="max-w-3xl"
      tone="ai"
      title="Modify the remediation plan"
      description="Your edit replaces the AI recommendation as the plan to approve. The AI's original is kept, and the change is recorded under your name."
      footer={
        <>
          <span className="mr-auto self-center text-2xs text-ink-faint">{Object.keys(changes).length ? `Changed: ${Object.keys(changes).join(', ').replace(/_/g, ' ')}` : 'No changes yet'}</span>
          <Button variant="ghost" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!valid || !Object.keys(changes).length} loading={pending} onClick={() => void save()}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Title">{(id) => <Input id={id} value={form.title} maxLength={200} onChange={(e) => set('title', e.target.value)} />}</Field>
        <Field label="Explanation">{(id) => <Textarea id={id} value={form.explanation} maxLength={3000} onChange={(e) => set('explanation', e.target.value)} />}</Field>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="label">Steps</h3>
            <Button size="sm" variant="ghost" icon={<Plus className="h-3.5 w-3.5" />} disabled={form.steps.length >= 12} onClick={() => set('steps', [...form.steps, { title: '', detail: '', command: null }])}>
              Add step
            </Button>
          </div>
          <ol className="space-y-3">
            {form.steps.map((s, i) => (
              <li key={i} className="space-y-2 rounded-lg border border-line bg-canvas/40 p-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-2xs text-ink-faint">{i + 1}</span>
                  <Input aria-label={`Step ${i + 1} title`} value={s.title} maxLength={200} onChange={(e) => setStep(i, { title: e.target.value })} placeholder="What to do" />
                  <Button size="sm" variant="ghost" aria-label={`Remove step ${i + 1}`} disabled={form.steps.length === 1} onClick={() => set('steps', form.steps.filter((_, j) => j !== i))}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <Textarea aria-label={`Step ${i + 1} detail`} value={s.detail} maxLength={2000} onChange={(e) => setStep(i, { detail: e.target.value })} className="min-h-[56px]" placeholder="Detail" />
                <Textarea
                  aria-label={`Step ${i + 1} command`}
                  value={s.command ?? ''}
                  maxLength={2000}
                  onChange={(e) => setStep(i, { command: e.target.value })}
                  className="min-h-[44px] font-mono text-xs"
                  placeholder="Command (optional) - VISTA never runs it"
                  spellCheck={false}
                />
              </li>
            ))}
          </ol>
        </section>

        <Field label="Configuration example (optional)">
          {(id) => <Textarea id={id} value={form.config_snippet ?? ''} maxLength={4000} onChange={(e) => set('config_snippet', e.target.value)} className="font-mono text-xs" spellCheck={false} />}
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Risk of the change">{(id) => <Textarea id={id} value={form.risk_of_change} maxLength={1500} onChange={(e) => set('risk_of_change', e.target.value)} />}</Field>
          <Field label="Rollback">{(id) => <Textarea id={id} value={form.rollback} maxLength={1500} onChange={(e) => set('rollback', e.target.value)} />}</Field>
          <Field label="How to check the fix">{(id) => <Textarea id={id} value={form.verification} maxLength={1500} onChange={(e) => set('verification', e.target.value)} />}</Field>
          <Field label="Side effects">{(id) => <Textarea id={id} value={form.side_effects ?? ''} maxLength={1500} onChange={(e) => set('side_effects', e.target.value)} />}</Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Estimated effort">
            {(id) => (
              <Select id={id} value={form.estimated_effort} onChange={(e) => set('estimated_effort', e.target.value as Editable['estimated_effort'])}>
                <option value="minutes">Minutes</option>
                <option value="hours">Hours</option>
                <option value="days">Days</option>
              </Select>
            )}
          </Field>
          <div className="pt-6">
            <Toggle checked={form.requires_downtime} onChange={(v) => set('requires_downtime', v)} label="Requires downtime" />
          </div>
        </div>
        {error && (
          <p className="rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-xs text-bad" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
