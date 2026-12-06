import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertOctagon, AlertTriangle, CheckCircle2, ChevronRight, Download, FileCode2, Hand, PencilLine, RefreshCw, RotateCcw, ShieldCheck, Sparkles, ThumbsDown, Wrench } from 'lucide-react';
import { ActivityTimeline } from '@/components/ActivityTimeline';
import { HudFrame } from '@/components/HudFrame';
import { ScanPipeline } from '@/components/ScanPipeline';
import { useActivity, useAiConfig, useCurrentFindings, useFindingRemediation, useFindings, useRemediations } from '@/app/data';
import { useSession } from '@/app/session';
import { api, ApiError, errorMessage } from '@/lib/api';
import { cn, formatDateTime } from '@/lib/format';
import type { Stage } from '@/lib/pipeline';
import { invalidate } from '@/lib/query';
import type { Finding, Remediation, RemediationOutcome, RemediationPlan } from '@/lib/types';
import {
  AiBadge,
  AiUnavailable,
  Badge,
  Button,
  Card,
  CodeBlock,
  ConfirmDialog,
  EmptyState,
  Field,
  OutcomeBadge,
  PageHeader,
  Prose,
  SectionLabel,
  SkeletonRows,
  Textarea,
  useToast,
} from '@/ui';
import { AiWorking } from './shared/AiWorking';
import { FindingHeader, useSelectedFinding } from './shared/FindingHeader';
import { FindingList } from './shared/FindingList';
import { PlanEditor } from './remediation/PlanEditor';

export function RemediationPage(): JSX.Element {
  const { findingId } = useParams();
  const navigate = useNavigate();
  const findings = useCurrentFindings();
  const allFindings = useFindings();
  const remediations = useRemediations();
  const selected = useSelectedFinding('/remediation', findingId, findings.data, allFindings.data);

  // Latest non-rejected plan per finding, for the list markers and the counts.
  const current = useMemo(() => {
    const map = new Map<string, Remediation>();
    for (const r of remediations.data ?? []) if (r.status !== 'rejected' && !map.has(r.finding_id)) map.set(r.finding_id, r);
    return map;
  }, [remediations.data]);

  const count = (...outcomes: RemediationOutcome[]): number => [...current.values()].filter((r) => outcomes.includes(r.outcome)).length;

  return (
    <>
      <PageHeader
        eyebrow="05 · Controlled remediation"
        title="Remediation"
        description="NIM recommends the fix. A person reviews, edits and approves it, applies it through their own change process, and VISTA re-scans to prove it held."
        icon={<Wrench className="h-5 w-5" />}
      />

      <RemediationFunnel
        loading={remediations.loading}
        proposed={count('proposed')}
        approved={count('approved')}
        executed={count('verifying', 'applied')}
        verified={count('verified')}
        failed={count('still_detected', 'verify_failed')}
      />

      <div className="mt-5 grid gap-5 lg:h-[calc(100vh-330px)] lg:min-h-[600px] lg:grid-cols-[340px_1fr]">
        <FindingList
          findings={findings.data}
          loading={findings.loading}
          error={findings.error}
          onRetry={findings.refresh}
          selectedId={selected?.id ?? null}
          onSelect={(id) => navigate(`/remediation/${id}`)}
          includeFixed
          marker={(f) => {
            const r = current.get(f.id);
            return r ? <OutcomeDot outcome={r.outcome} /> : null;
          }}
        />
        <Card className="min-h-0 overflow-y-auto">
          {selected ? (
            <Workspace key={selected.id} finding={selected} />
          ) : findings.loading ? (
            <SkeletonRows rows={8} />
          ) : (
            <EmptyState icon={<Wrench className="h-5 w-5" />} title="Awaiting scan" body="Remediation plans are drafted per finding after a scan." />
          )}
        </Card>
      </div>
    </>
  );
}

const FUNNEL_TONE: Record<string, string> = { ai: 'text-ai-soft', accent: 'text-accent-soft', ok: 'text-ok', default: 'text-ink' };

/** The remediation pipeline as a flow, not five equal-weight boxes: a recommendation moves right until it is verified, or branches off as a failed fix. */
function RemediationFunnel({
  loading,
  proposed,
  approved,
  executed,
  verified,
  failed,
}: {
  loading: boolean;
  proposed: number;
  approved: number;
  executed: number;
  verified: number;
  failed: number;
}): JSX.Element {
  const stages: { label: string; sub: string; value: number; tone: keyof typeof FUNNEL_TONE }[] = [
    { label: 'AI recommendations', sub: 'awaiting review', value: proposed, tone: proposed ? 'ai' : 'default' },
    { label: 'Approved actions', sub: 'to be applied', value: approved, tone: approved ? 'accent' : 'default' },
    { label: 'Executed', sub: 're-test pending or running', value: executed, tone: executed ? 'accent' : 'default' },
    { label: 'Verified fixed', sub: 'no longer detected', value: verified, tone: verified ? 'ok' : 'default' },
  ];
  return (
    <HudFrame designation="Remediation funnel" className="overflow-hidden">
      <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4" aria-label="Remediation pipeline, by stage">
        {stages.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2.5 bg-panel px-5 py-4">
            <div className="min-w-0 flex-1">
              <p className="label">{s.label}</p>
              <p className={cn('mt-1 font-display text-2xl font-semibold leading-none tabular', FUNNEL_TONE[s.tone])}>{loading ? '—' : s.value}</p>
              <p className="mt-1 text-2xs text-ink-faint">{s.sub}</p>
            </div>
            {i < stages.length - 1 && <ChevronRight className="hidden h-4 w-4 shrink-0 text-ink-faint lg:block" aria-hidden />}
          </li>
        ))}
      </ul>
      {failed > 0 && (
        <p className="flex items-center gap-2 border-t border-bad/25 bg-bad/[0.06] px-5 py-2.5 text-xs text-bad">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {failed} fix{failed === 1 ? '' : 'es'} did not hold on re-test - needs a new plan.
        </p>
      )}
    </HudFrame>
  );
}

const OUTCOME_DOT: Record<RemediationOutcome, string> = {
  proposed: 'bg-ai',
  approved: 'bg-accent',
  applied: 'bg-accent animate-pulse2',
  verifying: 'bg-accent animate-pulse2',
  verified: 'bg-ok',
  still_detected: 'bg-bad',
  verify_failed: 'bg-warn',
  rejected: 'bg-ink-faint',
};

const OutcomeDot = ({ outcome }: { outcome: RemediationOutcome }): JSX.Element => (
  <span className={cn('h-2 w-2 rounded-full', OUTCOME_DOT[outcome])} title={outcome.replace('_', ' ')} />
);

/** The brief's remediation pipeline, from real plan / analysis / verification state only. */
export function remediationStages(finding: Finding, r: Remediation | null | undefined): Stage[] {
  const o = r?.outcome;
  const warnings = r?.validation?.warnings ?? [];
  const dangers = warnings.filter((w) => w.level === 'danger').length;
  const executed = o === 'applied' || o === 'verifying' || o === 'verified' || o === 'still_detected' || o === 'verify_failed';
  return [
    { id: 'vuln', label: 'Vulnerability', detail: finding.severity, state: 'done' },
    { id: 'analysis', label: 'AI analysis', detail: finding.has_ai_analysis ? 'Analysed by NIM' : 'Not run (optional)', state: finding.has_ai_analysis ? 'done' : 'skipped' },
    { id: 'root', label: 'Root cause', detail: finding.has_ai_analysis ? 'In the analysis' : 'Needs AI analysis', state: finding.has_ai_analysis ? 'done' : 'waiting' },
    { id: 'plan', label: 'Plan', detail: r ? (r.modified_by ? `Edited by ${r.modified_by}` : 'AI recommendation') : 'Not drafted', state: r ? 'done' : 'waiting' },
    {
      id: 'risk',
      label: 'Risk check',
      detail: !r?.validation ? 'Not checked' : dangers ? `${dangers} dangerous operation${dangers === 1 ? '' : 's'}` : warnings.length ? `${warnings.length} caution${warnings.length === 1 ? '' : 's'}` : 'Passed',
      state: !r?.validation ? 'waiting' : dangers ? 'failed' : warnings.length ? 'partial' : 'done',
    },
    {
      id: 'approval',
      label: 'Human approval',
      detail: r?.approved_by ? `${r.approved_by} · ${formatDateTime(r.approved_at)}` : o === 'rejected' ? 'Rejected' : r ? 'Awaiting a person' : '—',
      state: r?.approved_by ? 'done' : o === 'rejected' ? 'failed' : r ? 'active' : 'waiting',
    },
    {
      id: 'execution',
      label: 'Execution',
      detail: r?.applied_by ? `By ${r.applied_by} · ${formatDateTime(r.applied_at)}` : o === 'approved' ? 'Operator applies it' : '—',
      state: executed ? 'done' : o === 'approved' ? 'active' : 'waiting',
    },
    {
      id: 'verification',
      label: 'Verification',
      detail: o === 'verified' ? 'No longer detected' : o === 'verifying' ? 'Re-scanning' : o === 'still_detected' ? 'Still detected' : o === 'verify_failed' ? 'Re-test could not run' : '—',
      state: o === 'verified' ? 'done' : o === 'verifying' ? 'active' : o === 'still_detected' || o === 'verify_failed' ? 'failed' : 'waiting',
    },
    {
      id: 'rollback',
      label: 'Rollback',
      detail: o === 'still_detected' ? 'Review: roll back if the change caused harm' : o === 'verified' ? 'Not needed' : 'Only if required',
      state: o === 'still_detected' ? 'partial' : 'skipped',
    },
  ];
}

type Dialog = 'approve' | 'reject' | 'applied' | 'edit' | null;

function Workspace({ finding }: { finding: Finding }): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const plan = useFindingRemediation(finding.id);
  const config = useAiConfig();
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState<unknown>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [pending, setPending] = useState(false);
  const [reason, setReason] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);

  const refreshAll = (): Promise<unknown> => Promise.all([plan.refresh(), invalidate('/api/remediations', '/api/findings', '/api/activity')]);

  const generate = async (refresh: boolean): Promise<void> => {
    setGenerating(true);
    setAiError(null);
    try {
      await api.proposeRemediation(finding.id, refresh, operator ?? undefined);
      await refreshAll();
      toast.success('AI recommendation ready', 'Review it - and edit it if needed - before approving.');
    } catch (err) {
      setAiError(err);
      if (!(err instanceof ApiError && err.aiUnavailable)) toast.error('Could not draft a plan', errorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const act = async (action: () => Promise<Remediation>, success: string, detail?: string): Promise<void> => {
    setPending(true);
    try {
      const result = await action();
      await refreshAll();
      if (result.verification_error) toast.error('Marked executed, but verification could not start', result.verification_error);
      else toast.success(success, detail);
      setDialog(null);
    } catch (err) {
      toast.error('Action failed', errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  const retest = async (): Promise<void> => {
    setPending(true);
    try {
      await api.verify(finding.id, operator ?? undefined);
      await refreshAll();
      toast.info('Re-test started', 'The target is re-scanned in the background.');
    } catch (err) {
      toast.error('Re-test could not start', errorMessage(err));
    } finally {
      setPending(false);
    }
  };

  const exportPlan = async (format: 'md' | 'patch'): Promise<void> => {
    if (!r) return;
    try {
      const result = await api.exportRemediation(r.id, format);
      if (result.saved) {
        toast.success('Plan exported');
        await invalidate('/api/activity', '/api/remediations');
      } else if (result.error) toast.error('Not exported', result.error);
    } catch (err) {
      toast.error('Not exported', errorMessage(err));
    }
  };

  const r = plan.data;
  const who = operator ?? 'operator';
  const failedFix = r?.outcome === 'still_detected' || r?.outcome === 'verify_failed';
  const warnings = r?.validation?.warnings ?? [];
  const dangers = warnings.filter((w) => w.level === 'danger');

  return (
    <div>
      <FindingHeader finding={finding} />
      <div className="space-y-6 p-6">
        <ScanPipeline stages={remediationStages(finding, r)} label="Remediation pipeline" columns="grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 min-[1800px]:grid-cols-9" />
        <SafetyNote />

        {generating ? (
          <AiWorking label={r ? 'Drafting a new remediation plan…' : 'Drafting a remediation plan…'} model={config.data?.settings.model} />
        ) : aiError ? (
          <AiUnavailable error={aiError} onRetry={() => void generate(Boolean(r))} />
        ) : plan.loading ? (
          <SkeletonRows rows={4} className="p-0" />
        ) : plan.error ? (
          <AiUnavailable error={plan.error} onRetry={plan.refresh} />
        ) : !r ? (
          finding.verify_status === 'FIXED' ? (
            <EmptyState icon={<CheckCircle2 className="h-5 w-5 text-ok" />} title="Verified fixed" body="A re-test no longer detects this finding." />
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-ai/30 bg-ai/[0.04] p-5">
              <div>
                <p className="text-[13px] font-medium text-ink">No remediation plan yet</p>
                <p className="mt-0.5 max-w-md text-xs text-ink-muted">NIM drafts steps, configuration, the risk of the change and how to roll it back. Nothing runs until a person approves and applies it.</p>
              </div>
              <Button variant="ai" icon={<Sparkles className="h-4 w-4" />} onClick={() => void generate(false)}>
                Draft remediation plan
              </Button>
            </div>
          )
        ) : (
          <>
            {/* the three distinct states of an action */}
            <div className="grid gap-3 md:grid-cols-3">
              <StateBox
                tone="ai"
                label="AI recommendation"
                active={r.status === 'proposed'}
                lines={[r.plan.title, r.modified_by ? `Edited by ${r.modified_by} · ${formatDateTime(r.modified_at)}` : `Drafted by ${r.model}`]}
              />
              <StateBox
                tone="accent"
                label="Approved action"
                active={r.status === 'approved'}
                lines={r.approved_by ? [`Approved by ${r.approved_by}`, formatDateTime(r.approved_at)] : r.status === 'rejected' ? [`Rejected${r.rejected_by ? ` by ${r.rejected_by}` : ''}`, r.rejected_reason ?? ''] : ['Not approved']}
              />
              <StateBox
                tone="ok"
                label="Executed action"
                active={r.status === 'applied'}
                lines={r.applied_by ? [`Applied by ${r.applied_by}`, formatDateTime(r.applied_at)] : ['Not executed']}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {r.outcome === 'proposed' && (
                <>
                  <Button
                    variant="primary"
                    icon={<ShieldCheck className="h-4 w-4" />}
                    onClick={() => {
                      setAcknowledged(false);
                      setDialog('approve');
                    }}
                  >
                    Approve
                  </Button>
                  <Button icon={<PencilLine className="h-4 w-4" />} onClick={() => setDialog('edit')}>
                    Modify
                  </Button>
                  <Button
                    variant="ghost"
                    icon={<ThumbsDown className="h-4 w-4" />}
                    onClick={() => {
                      setReason('');
                      setDialog('reject');
                    }}
                  >
                    Reject
                  </Button>
                  <Button variant="ghost" icon={<RefreshCw className="h-4 w-4" />} onClick={() => void generate(true)}>
                    Draft a different plan
                  </Button>
                </>
              )}
              {r.outcome === 'approved' && (
                <>
                  <Button variant="primary" icon={<Hand className="h-4 w-4" />} onClick={() => setDialog('applied')}>
                    I&apos;ve applied this fix
                  </Button>
                  <Button
                    variant="ghost"
                    icon={<ThumbsDown className="h-4 w-4" />}
                    onClick={() => {
                      setReason('');
                      setDialog('reject');
                    }}
                  >
                    Withdraw approval
                  </Button>
                </>
              )}
              {failedFix && (
                <>
                  {r.outcome === 'verify_failed' && (
                    <Button icon={<RotateCcw className="h-4 w-4" />} onClick={() => void retest()} loading={pending}>
                      Re-test again
                    </Button>
                  )}
                  <Button variant="ai" icon={<Sparkles className="h-4 w-4" />} onClick={() => void generate(true)}>
                    Draft a new plan
                  </Button>
                </>
              )}
              {(r.status === 'approved' || r.status === 'applied') && (
                <>
                  <Button variant="ghost" icon={<Download className="h-4 w-4" />} onClick={() => void exportPlan('md')}>
                    Export instructions
                  </Button>
                  {r.plan.patch && (
                    <Button variant="ghost" icon={<FileCode2 className="h-4 w-4" />} onClick={() => void exportPlan('patch')}>
                      Export patch
                    </Button>
                  )}
                </>
              )}
              <span className="ml-auto flex items-center gap-2">
                <OutcomeBadge outcome={r.outcome} />
              </span>
            </div>

            {warnings.length > 0 && <Warnings remediation={r} />}

            {r.original_plan && (
              <div className="rounded-xl border border-ai/20 bg-ai/[0.04] px-4 py-3 text-xs text-ink-muted">
                <span className="text-ink">This plan was edited by {r.modified_by}.</span> The AI&apos;s original recommendation is kept.{' '}
                <button className="text-ai-soft underline" onClick={() => setShowOriginal((s) => !s)} aria-expanded={showOriginal}>
                  {showOriginal ? 'Show the current plan' : 'Show the AI original'}
                </button>
              </div>
            )}

            <PlanBody plan={showOriginal && r.original_plan ? r.original_plan : r.plan} model={r.model} created={r.created_at} original={showOriginal} />
            <PlanHistory remediation={r} finding={finding} />
          </>
        )}
      </div>

      {r && (
        <>
          <PlanEditor remediation={r} open={dialog === 'edit'} onClose={() => setDialog(null)} onSaved={refreshAll} />

          <ConfirmDialog
            open={dialog === 'approve'}
            onClose={() => setDialog(null)}
            onConfirm={() => void act(() => api.approve(r.id, who, warnings.length > 0), 'Plan approved', 'Apply it on the target through your change process, then mark it applied.')}
            loading={pending}
            tone="ai"
            title="Approve this remediation plan?"
            confirmLabel="Approve"
            requireText="APPROVE"
            blocked={warnings.length > 0 && !acknowledged}
            body={
              <>
                You are approving <span className="text-ink">{r.plan.title}</span> for <span className="font-mono text-ink">{r.target}</span>, recorded as{' '}
                <span className="text-ink">{who}</span>. Approval turns the AI recommendation into an approved action. VISTA will not change the target: a person applies it,
                then marks it applied.
              </>
            }
          >
            <ChangeRisk plan={r.plan} />
            {warnings.length > 0 && (
              <label className={cn('flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs', dangers.length ? 'border-bad/40 bg-bad/[0.06]' : 'border-warn/30 bg-warn/[0.05]')}>
                <input type="checkbox" checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)} className="mt-0.5 accent-[#22d3ee]" />
                <span className="text-ink-muted">
                  <span className="font-medium text-ink">
                    I have reviewed the {warnings.length} validation warning{warnings.length === 1 ? '' : 's'}
                    {dangers.length ? `, including ${dangers.length} dangerous operation${dangers.length === 1 ? '' : 's'}` : ''}.
                  </span>{' '}
                  {warnings.map((w) => `${w.where}: ${w.message}`).join('; ')}
                </span>
              </label>
            )}
          </ConfirmDialog>

          <ConfirmDialog
            open={dialog === 'applied'}
            onClose={() => setDialog(null)}
            onConfirm={() => void act(() => api.markApplied(r.id, who), 'Marked executed', 'VISTA is re-scanning the target to verify the fix.')}
            loading={pending}
            title="Confirm the fix has been applied"
            confirmLabel="Confirm and verify"
            requireText="APPLIED"
            body={
              <>
                Confirm that <span className="text-ink">{r.plan.title}</span> has been applied to <span className="font-mono text-ink">{r.target}</span>. VISTA then re-runs the
                scanner that found this issue and records whether it is gone. Recorded as executed by <span className="text-ink">{who}</span>.
              </>
            }
          />

          <ConfirmDialog
            open={dialog === 'reject'}
            onClose={() => setDialog(null)}
            onConfirm={() => void act(() => api.reject(r.id, who, reason.trim() || undefined), 'Plan rejected')}
            loading={pending}
            tone="danger"
            title={r.status === 'approved' ? 'Withdraw approval and reject this plan?' : 'Reject this plan?'}
            confirmLabel="Reject plan"
            body="The plan is kept in the audit log as rejected. You can draft a new one afterwards."
          >
            <Field label="Reason (optional)">
              {(id) => <Textarea id={id} value={reason} onChange={(e) => setReason(e.target.value.slice(0, 500))} placeholder="e.g. conflicts with the load balancer config" />}
            </Field>
          </ConfirmDialog>
        </>
      )}
    </div>
  );
}

function StateBox({ tone, label, lines, active }: { tone: 'ai' | 'accent' | 'ok'; label: string; lines: string[]; active: boolean }): JSX.Element {
  const ring = { ai: 'border-ai/40 bg-ai/[0.06]', accent: 'border-accent/40 bg-accent/[0.06]', ok: 'border-ok/35 bg-ok/[0.05]' }[tone];
  const text = { ai: 'text-ai-soft', accent: 'text-accent-soft', ok: 'text-ok' }[tone];
  return (
    <div className={cn('rounded-xl border p-3.5 transition-colors', active ? ring : 'border-line bg-canvas/30')}>
      <p className={cn('font-mono text-[10.5px] uppercase tracking-[0.16em]', active ? text : 'text-ink-faint')}>{label}</p>
      {lines.filter(Boolean).map((l, i) => (
        <p key={i} className={cn('mt-1 truncate text-xs', i === 0 ? 'text-ink' : 'text-ink-faint')} title={l}>
          {l}
        </p>
      ))}
    </div>
  );
}

function SafetyNote(): JSX.Element {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-line bg-canvas/40 px-4 py-3 text-xs leading-relaxed text-ink-muted">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <p>
        <span className="font-medium text-ink">VISTA never executes remediation on your systems.</span> There is no route that runs a plan. Execution is performed by a person
        through your own change process; VISTA records who approved and who applied it, then verifies the result with a re-scan.
      </p>
    </div>
  );
}

function Warnings({ remediation: r }: { remediation: Remediation }): JSX.Element {
  const warnings = r.validation?.warnings ?? [];
  return (
    <section className="rounded-xl border border-warn/30 bg-warn/[0.04] p-4">
      <p className="flex items-center gap-2 text-xs font-semibold text-warn">
        <AlertTriangle className="h-4 w-4" /> Risk check: {warnings.length} warning{warnings.length === 1 ? '' : 's'} - approval requires acknowledging them
      </p>
      <ul className="mt-2 space-y-1">
        {warnings.map((w, i) => (
          <li key={i} className="flex items-start gap-2 text-xs">
            {w.level === 'danger' ? <AlertOctagon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-bad" /> : <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warn" />}
            <span className="text-ink-muted">
              <span className={cn('font-medium', w.level === 'danger' ? 'text-bad' : 'text-warn')}>{w.level === 'danger' ? 'Dangerous' : 'Caution'}</span> · {w.where}: {w.message}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ChangeRisk({ plan }: { plan: RemediationPlan }): JSX.Element {
  return (
    <div className="space-y-2 rounded-lg border border-warn/25 bg-warn/[0.05] p-3 text-xs">
      <div className="flex flex-wrap gap-2">
        <Badge tone="neutral">Effort: {plan.estimated_effort}</Badge>
        {plan.requires_downtime ? <Badge tone="bad">Requires downtime</Badge> : <Badge tone="ok">No downtime expected</Badge>}
      </div>
      {plan.risk_of_change && (
        <p className="text-ink-muted">
          <span className="font-medium text-warn">Risk of change: </span>
          {plan.risk_of_change}
        </p>
      )}
      {plan.rollback && (
        <p className="text-ink-muted">
          <span className="font-medium text-ink">Rollback: </span>
          {plan.rollback}
        </p>
      )}
    </div>
  );
}

function PlanBody({ plan: p, model, created, original }: { plan: RemediationPlan; model: string; created: string | null; original: boolean }): JSX.Element {
  return (
    <motion.div key={original ? 'original' : 'current'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center gap-2">
        <h3 className="text-[15px] font-semibold text-ink">{p.title}</h3>
        {original && <AiBadge label="AI original" />}
      </div>
      <p className="max-w-[80ch] text-[14px] leading-relaxed text-ink">{p.explanation}</p>

      {((p.prerequisites ?? []).length > 0 || (p.required_permissions ?? []).length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {(p.prerequisites ?? []).length > 0 && (
            <section>
              <SectionLabel>Prerequisites</SectionLabel>
              <ul className="list-disc space-y-1 pl-4 text-xs text-ink-muted">
                {p.prerequisites!.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
          {(p.required_permissions ?? []).length > 0 && (
            <section>
              <SectionLabel>Permissions needed</SectionLabel>
              <ul className="list-disc space-y-1 pl-4 text-xs text-ink-muted">
                {p.required_permissions!.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <section>
        <SectionLabel>Steps</SectionLabel>
        <ol className="space-y-3">
          {p.steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-accent/30 bg-accent/10 font-mono text-2xs font-semibold text-accent">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-ink">{s.title}</p>
                {s.detail && <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{s.detail}</p>}
                {s.command && (
                  <div className="mt-2">
                    <CodeBlock label="Command - review before running; VISTA does not run it">{s.command}</CodeBlock>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {p.config_snippet && <CodeBlock label="Configuration example">{p.config_snippet}</CodeBlock>}
      {p.patch && <CodeBlock label="Patch (unified diff)">{p.patch}</CodeBlock>}

      <div className="grid gap-5 md:grid-cols-2">
        <ChangeRisk plan={p} />
        <div className="space-y-4">
          {p.verification && <Prose label="Check it yourself">{p.verification}</Prose>}
          {p.side_effects && <Prose label="Side effects">{p.side_effects}</Prose>}
        </div>
      </div>

      <p className="border-t border-line pt-3 text-2xs text-ink-faint">
        Drafted by {model} {formatDateTime(created)}. Commands are suggestions for your environment, not verified instructions - review them before running anything.
      </p>
    </motion.div>
  );
}

/** Every recorded event for this plan and its finding. */
function PlanHistory({ remediation: r, finding }: { remediation: Remediation; finding: Finding }): JSX.Element {
  const events = useActivity(500);
  const own = useMemo(
    () => (events.data ?? []).filter((e) => e.ref_id === r.id || (e.ref_id === finding.id && (e.kind === 'verification' || e.kind === 'ai'))).slice().reverse(),
    [events.data, r.id, finding.id],
  );
  return (
    <section>
      <SectionLabel>Audit history</SectionLabel>
      {events.loading ? <SkeletonRows rows={3} className="p-0" /> : own.length ? <ActivityTimeline events={own} dense showDate /> : <p className="text-xs text-ink-faint">No events recorded.</p>}
    </section>
  );
}
