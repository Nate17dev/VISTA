import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Wrench,
  Lock,
  Undo2,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  ListChecks,
  AlertTriangle,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import {
  Panel,
  PanelHeader,
  Badge,
  SeverityBadge,
  Button,
  LinkButton,
  CodeBlock,
  DemoBadge,
  ConfirmDialog,
  EmptyState,
  useToast,
  Disclosure,
} from '@/components/ui';
import { AiNotice } from '@/components/common/AiNotice';
import { MOCK_REMEDIATIONS } from '@/services/mock/remediation';
import { MOCK_FINDINGS } from '@/services/mock/findings';
import { REMEDIATION_STATUS_CLASS, REMEDIATION_STATUS_LABEL } from '@/utils/severity';
import { absoluteTime, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { RemediationStatus } from '@/types';

export function RemediationDetail(): JSX.Element {
  const { remediationId } = useParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const base = MOCK_REMEDIATIONS.find((r) => r.id === remediationId);

  const [status, setStatus] = useState<RemediationStatus>(base?.status ?? 'recommended');
  const [dialog, setDialog] = useState<'approve' | 'reject' | 'apply' | 'rollback' | null>(null);
  const [typed, setTyped] = useState('');

  if (!base) {
    return (
      <div className="p-6">
        <EmptyState
          icon={<Wrench className="h-8 w-8" />}
          title="Remediation not found"
          description="That identifier is not in the current dataset."
          action={
            <LinkButton to="/remediation" variant="secondary" size="sm">
              Back to the remediation centre
            </LinkButton>
          }
        />
      </div>
    );
  }

  const finding = MOCK_FINDINGS.find((f) => f.id === base.findingId);
  const highImpact = base.impact === 'high';

  const act = (next: RemediationStatus, title: string, detail: string, tone: 'success' | 'warning' = 'success'): void => {
    setStatus(next);
    setDialog(null);
    setTyped('');
    push({ tone, title, detail });
  };

  return (
    <div>
      <PageHeader
        stage="remediate"
        crumbs={[{ label: 'Remediation Center', to: '/remediation' }, { label: base.id.toUpperCase() }]}
        title={base.findingTitle}
        description={base.summary}
        meta={
          <>
            <SeverityBadge severity={base.severity} size="xs" />
            <Badge size="xs" className={REMEDIATION_STATUS_CLASS[status]}>
              {REMEDIATION_STATUS_LABEL[status]}
            </Badge>
            {base.generatedByAI ? (
              <Badge size="xs" tone="accent">
                <Sparkles className="h-2.5 w-2.5" />
                AI draft
              </Badge>
            ) : null}
            <span className="text-[11px] text-ink-dim">
              Asset{' '}
              <Link to={`/assets/${base.assetId}`} className="hover:text-accent">
                {base.assetName}
              </Link>
            </span>
            <span className="text-[11px] text-ink-dim">Proposed {timeAgo(base.createdAt)}</span>
            <DemoBadge />
          </>
        }
        actions={
          <Button variant="quiet" onClick={() => navigate(-1)}>
            Back
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 p-4 md:p-6 xl:grid-cols-[1fr_330px]">
        <div className="space-y-4">
          {base.generatedByAI ? <AiNotice variant="banner" /> : null}

          <Panel>
            <PanelHeader icon={<ShieldAlert className="h-4 w-4" />} title="Problem" />
            <p className="px-5 py-4 text-[13px] leading-relaxed text-ink-muted">{base.problem}</p>
          </Panel>

          <Panel>
            <PanelHeader title="Root cause" subtitle="Why the defect exists, not just where it shows up" />
            <p className="px-5 py-4 text-[13px] leading-relaxed text-ink-muted">{base.rootCause}</p>
          </Panel>

          <Panel>
            <PanelHeader icon={<Wrench className="h-4 w-4" />} title="Recommended fix" />
            <p className="px-5 py-4 text-[13px] leading-relaxed text-ink-muted">{base.recommendedFix}</p>
          </Panel>

          <Panel>
            <PanelHeader
              title="Generated patch"
              subtitle="Review this in full before it goes anywhere near a branch"
              actions={
                <Badge size="xs" tone="muted">
                  {base.patch.language}
                </Badge>
              }
            />
            <div className="px-5 py-4">
              <CodeBlock
                code={base.patch.content}
                filename={base.patch.filename}
                language={base.patch.language}
                maxHeight="max-h-[520px]"
              />
              <p className="mt-2.5 text-[11px] leading-relaxed text-ink-dim">
                VISTA never applies a change itself. This is a diff to take into your own review and deployment process, where your
                existing controls still apply.
              </p>
            </div>
          </Panel>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
              <PanelHeader
                icon={<ListChecks className="h-4 w-4" />}
                title="Validation steps"
                subtitle="What proves the fix worked"
              />
              <ol className="space-y-3 px-5 py-4">
                {base.validationSteps.map((step) => (
                  <li key={step.order} className="flex gap-3">
                    <span className="mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-accent/30 bg-accent/[0.08] text-[10px] text-accent">
                      {step.order}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] text-ink">{step.title}</span>
                      <span className="mt-0.5 block text-[12px] leading-relaxed text-ink-faint">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Panel>

            <Panel className="border-sev-medium/25">
              <PanelHeader
                icon={<Undo2 className="h-4 w-4 text-sev-medium" />}
                title="Rollback plan"
                subtitle="The way back, decided before you go forward"
              />
              <ol className="space-y-3 px-5 py-4">
                {base.rollbackPlan.map((step) => (
                  <li key={step.order} className="flex gap-3">
                    <span className="mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-sev-medium/30 bg-sev-medium/[0.08] text-[10px] text-sev-medium">
                      {step.order}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[13px] text-ink">{step.title}</span>
                      <span className="mt-0.5 block text-[12px] leading-relaxed text-ink-faint">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Panel>
          </div>

          {finding ? (
            <Panel>
              <PanelHeader title="Source finding" subtitle="What this remediation is answering" />
              <div className="px-5 py-4">
                <Disclosure
                  title={finding.title}
                  subtitle={`${finding.reference} · ${finding.assetHost}`}
                  meta={<SeverityBadge severity={finding.severity} size="xs" />}
                >
                  <p className="text-[13px] leading-relaxed text-ink-muted">{finding.description}</p>
                  <LinkButton
                    to={`/vulnerabilities/${finding.id}`}
                    variant="quiet"
                    size="sm"
                    className="mt-3"
                    iconRight={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Open the finding
                  </LinkButton>
                </Disclosure>
              </div>
            </Panel>
          ) : null}
        </div>

        {/* Action rail */}
        <aside>
          <Panel accent className="sticky top-4">
            <PanelHeader title="Decision" subtitle="Nothing here is one accidental click" dense />
            <div className="space-y-3 px-4 py-4 text-[12px]">
              <Row
                label="Current status"
                value={
                  <Badge size="xs" className={REMEDIATION_STATUS_CLASS[status]}>
                    {REMEDIATION_STATUS_LABEL[status]}
                  </Badge>
                }
              />
              <Row
                label="Impact"
                value={
                  <span
                    className={highImpact ? 'text-sev-critical' : base.impact === 'moderate' ? 'text-sev-medium' : 'text-ink-muted'}
                  >
                    {base.impact}
                  </span>
                }
              />
              <Row label="Effort" value={base.estimatedEffort} />
              <Row label="Restart required" value={base.requiresRestart ? 'Yes' : 'No'} />
              <Row label="Approval" value={base.requiresApproval ? 'Required' : 'Not required'} />
              {base.approvedBy ? (
                <Row label="Approved by" value={`${base.approvedBy} · ${timeAgo(base.approvedAt ?? '')}`} />
              ) : null}
              {base.appliedAt ? <Row label="Applied" value={absoluteTime(base.appliedAt)} /> : null}
            </div>

            {base.requiresApproval ? (
              <div className="mx-4 mb-3 flex gap-2.5 rounded-card border border-sev-medium/30 bg-sev-medium/[0.06] px-3 py-2.5">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sev-medium" />
                <p className="text-[11px] leading-relaxed text-ink-muted">
                  <span className="font-medium text-sev-medium">Approval required.</span>{' '}
                  {highImpact
                    ? 'High-impact changes need an owner-role approver, and the confirmation asks you to type the asset name.'
                    : 'A second security engineer must approve before this can be applied.'}
                </p>
              </div>
            ) : null}

            <div className="space-y-2 border-t border-hairline/40 px-4 py-4">
              <Button
                variant="primary"
                block
                disabled={status === 'approved' || status === 'verified'}
                icon={<CheckCircle2 className="h-4 w-4" />}
                onClick={() => setDialog('approve')}
              >
                Approve
              </Button>
              <Button
                variant="secondary"
                block
                disabled={status !== 'approved'}
                icon={<Wrench className="h-4 w-4" />}
                onClick={() => setDialog('apply')}
              >
                Mark as applied
              </Button>
              <Button variant="quiet" block icon={<XCircle className="h-4 w-4" />} onClick={() => setDialog('reject')}>
                Reject
              </Button>
              <Button
                variant="danger"
                block
                disabled={!base.appliedAt && status !== 'verification-required'}
                icon={<Undo2 className="h-4 w-4" />}
                onClick={() => setDialog('rollback')}
              >
                Roll back
              </Button>
              {status === 'verification-required' ? (
                <LinkButton
                  to="/verification"
                  variant="secondary"
                  block
                  className="mt-1"
                  iconRight={<ArrowRight className="h-3.5 w-3.5" />}
                >
                  Go to verification
                </LinkButton>
              ) : null}
            </div>

            <div className="flex gap-2.5 border-t border-hairline/40 px-4 py-3">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-dim" />
              <p className="text-[10px] leading-relaxed text-ink-dim">
                Approving records intent. VISTA does not push changes to your infrastructure — your own pipeline does, with its own
                controls.
              </p>
            </div>
          </Panel>
        </aside>
      </div>

      <ConfirmDialog
        open={dialog === 'approve'}
        onCancel={() => {
          setDialog(null);
          setTyped('');
        }}
        onConfirm={() => act('approved', 'Remediation approved', `${base.id.toUpperCase()} approved for the next release window.`)}
        tone={highImpact ? 'danger' : 'default'}
        title="Approve this remediation"
        confirmLabel="Approve"
        typeToConfirm={highImpact ? base.assetName : undefined}
        typed={typed}
        onTypedChange={setTyped}
        body={
          <p>
            You are approving the change described above against <span className="text-ink">{base.assetName}</span>.
            {highImpact ? ' This is a high-impact change on a tier-0 asset — type the asset name to confirm.' : ''}
          </p>
        }
        checklist={[
          'You have read the patch in full, not only the summary.',
          `The rollback plan is workable${base.requiresRestart ? ' and a restart is acceptable in this window' : ''}.`,
          'Your approval is recorded in the audit log with your account.',
        ]}
      />

      <ConfirmDialog
        open={dialog === 'apply'}
        onCancel={() => setDialog(null)}
        onConfirm={() => act('verification-required', 'Marked as applied', 'A verification re-scan has been queued.')}
        title="Mark this remediation as applied"
        confirmLabel="Mark applied"
        body={
          <p>
            Confirm the change is live in the target environment. VISTA will queue a verification re-scan to check it actually held.
          </p>
        }
        checklist={[
          'The change is deployed, not merely merged.',
          'A verification re-scan will run against the original detection.',
          'The finding stays open until verification passes.',
        ]}
      />

      <ConfirmDialog
        open={dialog === 'reject'}
        onCancel={() => setDialog(null)}
        onConfirm={() =>
          act('rejected', 'Remediation rejected', 'Returned to the engineering team. The finding stays open.', 'warning')
        }
        tone="danger"
        title="Reject this remediation"
        confirmLabel="Reject"
        body={
          <p>The finding stays open and counted in the risk score. Record why, so the next proposal does not repeat the problem.</p>
        }
        checklist={[
          'The underlying finding is not closed by this action.',
          'Rejection and rejector are recorded in the audit log.',
        ]}
      />

      <ConfirmDialog
        open={dialog === 'rollback'}
        onCancel={() => {
          setDialog(null);
          setTyped('');
        }}
        onConfirm={() =>
          act('rolled-back', 'Rollback recorded', 'The finding has been reopened and the on-call engineer notified.', 'warning')
        }
        tone="danger"
        title="Roll back this change"
        confirmLabel="Roll back"
        typeToConfirm={base.assetName}
        typed={typed}
        onTypedChange={setTyped}
        body={
          <p>
            Rolling back reverts <span className="text-ink">{base.assetName}</span> to its previous state and reopens the finding.
            Follow the rollback plan above rather than improvising — step 1 is{' '}
            <span className="text-ink">{base.rollbackPlan[0]?.title}</span>.
          </p>
        }
        checklist={[
          'The vulnerability returns and is counted in the risk score again.',
          'Any compensating control noted in the rollback plan must stay in place.',
          'The rollback is recorded in the audit log and the on-call engineer is notified.',
        ]}
      />
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-ink-dim">{label}</span>
      <span className={cn('truncate text-right text-ink-muted')}>{value}</span>
    </div>
  );
}
