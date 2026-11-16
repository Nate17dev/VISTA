import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Bug,
  Wrench,
  ListChecks,
  ScanLine,
  Flag,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  Loader2,
  Circle,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { Panel, PanelHeader, Badge, SeverityBadge, Button, DemoBadge, EmptyState, useToast, ConfirmDialog } from '@/components/ui';
import { MOCK_VERIFICATIONS } from '@/services/mock/remediation';
import { VERIFICATION_CLASS, VERIFICATION_LABEL, SEVERITY_HEX } from '@/utils/severity';
import { absoluteTime, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { Verification as VerificationRecord, VerificationResult } from '@/types';

const FLOW = [
  { id: 'finding', label: 'Finding', icon: <Bug className="h-3.5 w-3.5" /> },
  { id: 'remediation', label: 'Remediation', icon: <Wrench className="h-3.5 w-3.5" /> },
  { id: 'validation', label: 'Validation', icon: <ListChecks className="h-3.5 w-3.5" /> },
  { id: 'rescan', label: 'Re-scan', icon: <ScanLine className="h-3.5 w-3.5" /> },
  { id: 'result', label: 'Result', icon: <Flag className="h-3.5 w-3.5" /> },
];

const STEP_ICON = {
  complete: <CheckCircle2 className="h-3.5 w-3.5" />,
  active: <Loader2 className="h-3.5 w-3.5 animate-spin" />,
  pending: <Circle className="h-3.5 w-3.5" />,
  failed: <XCircle className="h-3.5 w-3.5" />,
} as const;

const STEP_CLASS = {
  complete: 'text-state-ok border-state-ok/30 bg-state-ok/[0.07]',
  active: 'text-accent border-accent/35 bg-accent/[0.08]',
  pending: 'text-ink-dim border-hairline/50 bg-white/[0.015]',
  failed: 'text-sev-critical border-sev-critical/35 bg-sev-critical/[0.07]',
} as const;

export function Verification(): JSX.Element {
  const [filter, setFilter] = useState<VerificationResult | 'all'>('all');
  const [selectedId, setSelectedId] = useState(MOCK_VERIFICATIONS[0]?.id ?? '');
  const [rescanning, setRescanning] = useState<VerificationRecord | null>(null);
  const { push } = useToast();

  const rows = MOCK_VERIFICATIONS.filter((v) => filter === 'all' || v.result === filter);
  const selected = MOCK_VERIFICATIONS.find((v) => v.id === selectedId) ?? rows[0] ?? MOCK_VERIFICATIONS[0];

  const counts = (['fixed', 'partially-resolved', 'still-vulnerable', 'verification-failed', 'pending'] as const).reduce(
    (acc, key) => ({ ...acc, [key]: MOCK_VERIFICATIONS.filter((v) => v.result === key).length }),
    {} as Record<VerificationResult, number>,
  );

  return (
    <div>
      <PageHeader
        stage="verify"
        crumbs={[{ label: 'Verification' }]}
        title="Verification"
        description="A fix is not finished when it ships. Every remediation is re-scanned against the original detection, and the result is evidence either way."
        meta={
          <>
            <DemoBadge label="Demo verifications" />
            <span className="text-[11px] text-ink-dim">
              {counts.fixed} fixed · {counts['partially-resolved']} partial · {counts.pending} pending
            </span>
          </>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        {/* The loop, stated once */}
        <Panel accent className="overflow-hidden">
          <div className="flex flex-wrap items-center gap-y-3 px-5 py-4">
            {FLOW.map((step, i) => (
              <div key={step.id} className="flex items-center">
                <span className="inline-flex items-center gap-2 rounded-md border border-hairline/55 bg-white/[0.02] px-3 py-1.5 text-[12px] text-ink-muted">
                  <span className="text-accent/80">{step.icon}</span>
                  {step.label}
                </span>
                {i < FLOW.length - 1 ? <ArrowRight className="mx-2 h-3.5 w-3.5 shrink-0 text-ink-dim" /> : null}
              </div>
            ))}
            <p className="ml-auto max-w-sm text-[11px] leading-relaxed text-ink-faint">
              Detect, fix, then prove it held. A remediation stays open until a re-scan says otherwise.
            </p>
          </div>
        </Panel>

        {/* Result summary */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {(['fixed', 'partially-resolved', 'still-vulnerable', 'verification-failed', 'pending'] as const).map((result) => {
            const active = filter === result;
            return (
              <button
                key={result}
                onClick={() => setFilter(active ? 'all' : result)}
                data-cursor="target"
                className={cn(
                  'panel px-4 py-3.5 text-left transition-all duration-200',
                  active ? 'border-accent/40 bg-accent/[0.05]' : 'hover:border-hairline-strong/50',
                )}
              >
                <span className="eyebrow block">{VERIFICATION_LABEL[result]}</span>
                <p className="mono mt-2.5 text-[26px] font-semibold leading-none text-ink">{counts[result]}</p>
              </button>
            );
          })}
        </section>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[340px_1fr]">
          {/* Queue */}
          <Panel className="overflow-hidden">
            <PanelHeader
              title="Verification queue"
              dense
              actions={
                filter === 'all' ? (
                  <span className="text-[11px] text-ink-dim">{rows.length} items</span>
                ) : (
                  <button
                    onClick={() => setFilter('all')}
                    data-cursor="action"
                    className="rounded border border-accent/30 bg-accent/[0.08] px-2 py-0.5 text-[10px] text-accent transition-colors hover:bg-accent/[0.14]"
                  >
                    Clear filter
                  </button>
                )
              }
            />
            {rows.length === 0 ? (
              <EmptyState
                title="Nothing in this state"
                description="No verification currently sits here. Re-scans move through queued, running and then a recorded result."
                ask="Which remediations are still waiting to be verified?"
              />
            ) : (
              <ul className="divide-y divide-hairline/25">
                {rows.map((record) => {
                  const active = record.id === selected?.id;
                  return (
                    <li key={record.id}>
                      <button
                        onClick={() => setSelectedId(record.id)}
                        data-cursor="target"
                        className={cn(
                          'block w-full px-4 py-3 text-left transition-colors',
                          active ? 'bg-accent/[0.06]' : 'hover:bg-white/[0.03]',
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <SeverityBadge severity={record.severity} size="xs" showDot={false} />
                          <Badge size="xs" className={VERIFICATION_CLASS[record.result]}>
                            {VERIFICATION_LABEL[record.result]}
                          </Badge>
                        </div>
                        <p className={cn('mt-2 line-clamp-2 text-[12.5px] leading-snug', active ? 'text-ink' : 'text-ink-muted')}>
                          {record.findingTitle}
                        </p>
                        <p className="mt-1 truncate text-[11px] text-ink-dim">{record.assetName}</p>
                        <p className="mt-1 text-[10px] text-ink-dim">Requested {timeAgo(record.requestedAt)}</p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {/* Detail */}
          {selected ? (
            <div className="space-y-4">
              <Panel>
                <PanelHeader
                  title={selected.findingTitle}
                  subtitle={
                    <span>
                      {selected.assetName} · remediation{' '}
                      <Link to={`/remediation/${selected.remediationId}`} className="text-accent hover:text-accent-soft">
                        {selected.remediationId.toUpperCase()}
                      </Link>
                    </span>
                  }
                  actions={
                    <Badge size="sm" className={VERIFICATION_CLASS[selected.result]}>
                      {VERIFICATION_LABEL[selected.result]}
                    </Badge>
                  }
                />

                {/* Steps */}
                <div className="px-5 py-4">
                  <ol className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {selected.steps.map((step) => (
                      <li key={step.id} className={cn('rounded-card border px-3 py-2.5', STEP_CLASS[step.state])}>
                        <div className="flex items-center gap-2">
                          {STEP_ICON[step.state]}
                          <span className="text-[11px] font-medium">{step.label}</span>
                        </div>
                        <p className="mt-1.5 text-[10px] opacity-75">
                          {step.at ? timeAgo(step.at) : step.state === 'active' ? 'In progress' : 'Waiting'}
                        </p>
                      </li>
                    ))}
                  </ol>
                </div>
              </Panel>

              {/* Before / after */}
              <div className="grid gap-4 lg:grid-cols-2">
                <Panel className="border-sev-critical/25">
                  <PanelHeader
                    title="Before"
                    subtitle="State when the finding was raised"
                    dense
                    actions={
                      <span className="mono text-[12px]" style={{ color: SEVERITY_HEX[selected.before.severity] }}>
                        CVSS {selected.before.cvss.toFixed(1)}
                      </span>
                    }
                  />
                  <div className="px-4 py-3.5">
                    <p className="text-[12px] text-ink-muted">{selected.before.status}</p>
                    <pre className="mono mt-2.5 max-h-[220px] overflow-auto whitespace-pre-wrap rounded-card border border-hairline/45 bg-canvas-deep/60 px-3 py-2.5 text-[11px] leading-relaxed text-ink-faint">
                      {selected.before.evidence}
                    </pre>
                  </div>
                </Panel>

                <Panel
                  className={cn(
                    selected.result === 'fixed'
                      ? 'border-state-ok/25'
                      : selected.result === 'partially-resolved'
                        ? 'border-sev-medium/25'
                        : selected.result === 'verification-failed'
                          ? 'border-sev-high/25'
                          : 'border-hairline/50',
                  )}
                >
                  <PanelHeader
                    title="After"
                    subtitle="State at the verification re-scan"
                    dense
                    actions={
                      selected.after.cvss !== null ? (
                        <span className="mono text-[12px] text-sev-medium">CVSS {selected.after.cvss.toFixed(1)}</span>
                      ) : (
                        <span className="text-[11px] text-ink-dim">No score yet</span>
                      )
                    }
                  />
                  <div className="px-4 py-3.5">
                    <p className="text-[12px] text-ink-muted">{selected.after.status}</p>
                    <pre className="mono mt-2.5 max-h-[220px] overflow-auto whitespace-pre-wrap rounded-card border border-hairline/45 bg-canvas-deep/60 px-3 py-2.5 text-[11px] leading-relaxed text-ink-faint">
                      {selected.after.evidence}
                    </pre>
                  </div>
                </Panel>
              </div>

              <Panel>
                <PanelHeader title="Analyst notes" dense />
                <p className="px-4 py-3.5 text-[13px] leading-relaxed text-ink-muted">{selected.notes}</p>
                <div className="flex flex-wrap items-center gap-2 border-t border-hairline/40 px-4 py-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<RefreshCw className="h-3.5 w-3.5" />}
                    onClick={() => setRescanning(selected)}
                  >
                    Request re-scan
                  </Button>
                  <Link
                    to={`/vulnerabilities/${selected.findingId}`}
                    data-cursor="action"
                    className="inline-flex h-7 items-center gap-1.5 rounded-md border border-hairline/60 px-2.5 text-[12px] text-ink-muted transition-colors hover:border-accent/35 hover:text-accent"
                  >
                    Open finding
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <span className="ml-auto text-[10px] text-ink-dim">
                    Requested {absoluteTime(selected.requestedAt)}
                    {selected.completedAt ? ` · completed ${absoluteTime(selected.completedAt)}` : ''}
                  </span>
                </div>
              </Panel>
            </div>
          ) : (
            <EmptyState icon={<BadgeCheck className="h-8 w-8" />} title="Select a verification to review" />
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(rescanning)}
        onCancel={() => setRescanning(null)}
        onConfirm={() => {
          if (rescanning) {
            push({
              tone: 'success',
              title: 'Re-scan queued',
              detail: `Verification for ${rescanning.findingTitle.slice(0, 40)}… will re-run the original detection.`,
            });
          }
          setRescanning(null);
        }}
        title="Request a verification re-scan"
        confirmLabel="Queue re-scan"
        body={
          <p>
            VISTA will re-run the detection that raised this finding against{' '}
            <span className="text-ink">{rescanning?.assetName}</span> and compare the result with the stored evidence.
          </p>
        }
        checklist={[
          'Only the original detection is re-run — this is not a full scan.',
          'The result is recorded whether the fix held or not.',
          'Re-scanning generates traffic against the target and is audit-logged.',
        ]}
      />
    </div>
  );
}
