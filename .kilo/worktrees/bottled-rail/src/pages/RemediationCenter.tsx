import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wrench, ShieldAlert, CheckCircle2, Clock, BadgeCheck, ArrowRight, Lock, Sparkles } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { FilterBar } from '@/components/common/FilterBar';
import {
  Panel,
  PanelHeader,
  Badge,
  SeverityBadge,
  Tabs,
  DemoBadge,
  EmptyState,
  Button,
  ConfirmDialog,
  useToast,
  Tooltip,
} from '@/components/ui';
import { MOCK_REMEDIATIONS } from '@/services/mock/remediation';
import { REMEDIATION_STATUS_CLASS, REMEDIATION_STATUS_LABEL } from '@/utils/severity';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { Remediation, RemediationStatus } from '@/types';

type Bucket = 'recommended' | 'pending-approval' | 'applied' | 'verification-required' | 'verified' | 'all';

const BUCKETS: { id: Bucket; label: string; match: (r: Remediation) => boolean; icon: JSX.Element }[] = [
  {
    id: 'recommended',
    label: 'Recommended fixes',
    match: (r) => r.status === 'recommended',
    icon: <Sparkles className="h-3.5 w-3.5" />,
  },
  {
    id: 'pending-approval',
    label: 'Pending approval',
    match: (r) => r.status === 'pending-approval',
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  {
    id: 'applied',
    label: 'Applied fixes',
    match: (r) => r.status === 'applied' || r.status === 'approved',
    icon: <Wrench className="h-3.5 w-3.5" />,
  },
  {
    id: 'verification-required',
    label: 'Verification required',
    match: (r) => r.status === 'verification-required',
    icon: <ShieldAlert className="h-3.5 w-3.5" />,
  },
  { id: 'verified', label: 'Verified', match: (r) => r.status === 'verified', icon: <BadgeCheck className="h-3.5 w-3.5" /> },
  { id: 'all', label: 'All', match: () => true, icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
];

export function RemediationCenter(): JSX.Element {
  const [bucket, setBucket] = useState<Bucket>('recommended');
  const [search, setSearch] = useState('');
  const [approving, setApproving] = useState<Remediation | null>(null);
  const [rejecting, setRejecting] = useState<Remediation | null>(null);
  const [statuses, setStatuses] = useState<Record<string, RemediationStatus>>({});
  const { push } = useToast();

  const statusOf = (r: Remediation): RemediationStatus => statuses[r.id] ?? r.status;

  const rows = useMemo(() => {
    const active = BUCKETS.find((b) => b.id === bucket) ?? BUCKETS[0];
    return MOCK_REMEDIATIONS.map((r) => ({ ...r, status: statusOf(r) }))
      .filter((r) => active.match(r))
      .filter((r) => {
        if (!search) return true;
        const needle = search.toLowerCase();
        return [r.findingTitle, r.assetName, r.summary, r.id].join(' ').toLowerCase().includes(needle);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bucket, search, statuses]);

  return (
    <div>
      <PageHeader
        stage="remediate"
        crumbs={[{ label: 'Remediation Center' }]}
        title="Remediation Center"
        description="Proposed fixes, what they change, and who has to agree before anything is applied."
        meta={
          <>
            <DemoBadge label="Demo remediations" />
            <span className="text-[11px] text-ink-dim">
              {MOCK_REMEDIATIONS.filter((r) => statusOf(r) === 'pending-approval').length} awaiting approval ·{' '}
              {MOCK_REMEDIATIONS.filter((r) => statusOf(r) === 'verification-required').length} awaiting verification
            </span>
          </>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        {/* Stage counts */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          {BUCKETS.filter((b) => b.id !== 'all').map((b) => {
            const count = MOCK_REMEDIATIONS.map((r) => ({ ...r, status: statusOf(r) })).filter(b.match).length;
            const active = bucket === b.id;
            return (
              <button
                key={b.id}
                onClick={() => setBucket(b.id)}
                data-cursor="target"
                className={cn(
                  'panel px-4 py-3.5 text-left transition-all duration-200',
                  active ? 'border-accent/40 bg-accent/[0.05]' : 'hover:border-hairline-strong/50',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="eyebrow">{b.label}</span>
                  <span className={cn(active ? 'text-accent' : 'text-ink-dim')}>{b.icon}</span>
                </div>
                <p className={cn('mono mt-2.5 text-[26px] font-semibold leading-none', active ? 'text-accent' : 'text-ink')}>
                  {count}
                </p>
              </button>
            );
          })}
        </section>

        <Panel className="overflow-hidden">
          <PanelHeader
            title="Remediation queue"
            subtitle="Each item names the change, its blast radius and who must approve it"
            actions={<DemoBadge />}
          />
          <div className="border-b border-hairline/40 px-4 py-2.5">
            <Tabs
              variant="pill"
              value={bucket}
              onChange={setBucket}
              items={BUCKETS.map((b) => ({
                value: b.id,
                label: b.label,
                icon: b.icon,
                count: MOCK_REMEDIATIONS.map((r) => ({ ...r, status: statusOf(r) })).filter(b.match).length,
              }))}
            />
          </div>
          <FilterBar
            search={search}
            onSearch={setSearch}
            placeholder="Search by finding, asset or fix…"
            right={<span className="text-[11px] text-ink-dim">{rows.length} items</span>}
          />

          {rows.length === 0 ? (
            <EmptyState
              icon={<Wrench className="h-8 w-8" />}
              title="Nothing in this stage"
              description="Move to another stage to see the rest of the queue — an empty stage usually means work has moved on rather than stalled."
              ask="Which remediations should be prioritised next?"
            />
          ) : (
            <ul className="divide-y divide-hairline/25">
              {rows.map((remediation) => (
                <li key={remediation.id} className="px-4 py-4 transition-colors hover:bg-white/[0.02] md:px-5">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <SeverityBadge severity={remediation.severity} size="xs" />
                        <Badge size="xs" className={REMEDIATION_STATUS_CLASS[remediation.status]}>
                          {REMEDIATION_STATUS_LABEL[remediation.status]}
                        </Badge>
                        {remediation.generatedByAI ? (
                          <Badge size="xs" tone="accent">
                            <Sparkles className="h-2.5 w-2.5" />
                            AI draft
                          </Badge>
                        ) : null}
                        {remediation.requiresApproval ? (
                          <Tooltip content="A second person must approve before this can be applied." side="top">
                            <Badge size="xs" tone="warn">
                              <Lock className="h-2.5 w-2.5" />
                              Approval required
                            </Badge>
                          </Tooltip>
                        ) : null}
                        <span className="mono text-[10px] text-ink-dim">{remediation.id.toUpperCase()}</span>
                      </div>

                      <Link to={`/remediation/${remediation.id}`} data-cursor="action" className="mt-2 block">
                        <h3 className="text-[14px] font-medium leading-snug text-ink transition-colors hover:text-accent">
                          {remediation.findingTitle}
                        </h3>
                      </Link>
                      <p className="mt-1.5 max-w-3xl text-[12.5px] leading-relaxed text-ink-muted">{remediation.summary}</p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-dim">
                        <span>
                          Asset{' '}
                          <Link to={`/assets/${remediation.assetId}`} className="text-ink-faint hover:text-accent">
                            {remediation.assetName}
                          </Link>
                        </span>
                        <span>Effort {remediation.estimatedEffort}</span>
                        <span
                          className={cn(
                            remediation.impact === 'high'
                              ? 'text-sev-critical'
                              : remediation.impact === 'moderate'
                                ? 'text-sev-medium'
                                : 'text-ink-dim',
                          )}
                        >
                          {remediation.impact} impact
                        </span>
                        {remediation.requiresRestart ? <span>Requires restart</span> : null}
                        <span>Proposed {timeAgo(remediation.createdAt)}</span>
                        {remediation.approvedBy ? (
                          <span className="text-state-ok">Approved by {remediation.approvedBy}</span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Link
                        to={`/remediation/${remediation.id}`}
                        data-cursor="action"
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-hairline/60 px-2.5 text-[12px] text-ink-muted transition-colors hover:border-accent/35 hover:text-accent"
                      >
                        Review
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                      {remediation.status === 'pending-approval' || remediation.status === 'recommended' ? (
                        <>
                          <Button variant="quiet" size="sm" onClick={() => setRejecting(remediation)}>
                            Reject
                          </Button>
                          <Button variant="primary" size="sm" onClick={() => setApproving(remediation)}>
                            Approve
                          </Button>
                        </>
                      ) : null}
                      {remediation.status === 'verification-required' ? (
                        <Link
                          to="/verification"
                          data-cursor="action"
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-sev-high/35 bg-sev-high/[0.08] px-2.5 text-[12px] text-sev-high transition-colors hover:bg-sev-high/[0.14]"
                        >
                          Validate
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <ConfirmDialog
        open={Boolean(approving)}
        onCancel={() => setApproving(null)}
        onConfirm={() => {
          if (approving) {
            setStatuses((c) => ({ ...c, [approving.id]: 'approved' }));
            push({
              tone: 'success',
              title: 'Remediation approved',
              detail: `${approving.id.toUpperCase()} approved and queued for the next release window.`,
            });
          }
          setApproving(null);
        }}
        tone={approving?.impact === 'high' ? 'danger' : 'default'}
        title="Approve this remediation"
        confirmLabel="Approve"
        body={
          <p>
            Approving <span className="mono text-ink">{approving?.id.toUpperCase()}</span> authorises the change described on the
            remediation page against <span className="text-ink">{approving?.assetName}</span>. It does not apply the change — that
            happens in your deployment pipeline.
          </p>
        }
        checklist={[
          `Impact assessed as ${approving?.impact ?? '—'}${approving?.requiresRestart ? ', and the service restarts' : ''}.`,
          'The rollback plan on the remediation page is workable in your environment.',
          'Your approval is recorded in the audit log with your account and this timestamp.',
        ]}
      />

      <ConfirmDialog
        open={Boolean(rejecting)}
        onCancel={() => setRejecting(null)}
        onConfirm={() => {
          if (rejecting) {
            setStatuses((c) => ({ ...c, [rejecting.id]: 'rejected' }));
            push({
              tone: 'warning',
              title: 'Remediation rejected',
              detail: `${rejecting.id.toUpperCase()} returned to the engineering team.`,
            });
          }
          setRejecting(null);
        }}
        title="Reject this remediation"
        confirmLabel="Reject"
        tone="danger"
        body={
          <p>
            The finding stays open and returns to the engineering team. Record why in the remediation notes so the next proposal
            does not repeat the problem.
          </p>
        }
        checklist={[
          'The underlying finding remains open and counted in the risk score.',
          'Rejection and rejector are recorded in the audit log.',
        ]}
      />
    </div>
  );
}
