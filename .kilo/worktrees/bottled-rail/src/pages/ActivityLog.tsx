import { Fragment, useMemo, useState } from 'react';
import {
  ScrollText,
  Download,
  CheckCircle2,
  XCircle,
  Clock,
  ScanLine,
  ShieldAlert,
  Wrench,
  BadgeCheck,
  FileText,
  Settings2,
  KeyRound,
  LogIn,
  Boxes,
  ChevronRight,
} from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { FilterBar, FilterSelect } from '@/components/common/FilterBar';
import { Panel, PanelHeader, TableShell, Th, Td, Tr, Badge, Button, DemoBadge, EmptyState, useToast } from '@/components/ui';
import { MOCK_ACTIVITY } from '@/services/mock/org';
import { ENV_CLASS, ENV_LABEL } from '@/utils/severity';
import { absoluteTime, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { ActivityAction, ActivityLog, Environment } from '@/types';

const ACTION_ICON: Record<string, JSX.Element> = {
  scan: <ScanLine className="h-3.5 w-3.5" />,
  finding: <ShieldAlert className="h-3.5 w-3.5" />,
  remediation: <Wrench className="h-3.5 w-3.5" />,
  verification: <BadgeCheck className="h-3.5 w-3.5" />,
  report: <FileText className="h-3.5 w-3.5" />,
  settings: <Settings2 className="h-3.5 w-3.5" />,
  auth: <LogIn className="h-3.5 w-3.5" />,
  apikey: <KeyRound className="h-3.5 w-3.5" />,
  asset: <Boxes className="h-3.5 w-3.5" />,
};

const RESULT_META = {
  success: {
    icon: <CheckCircle2 className="h-3 w-3" />,
    className: 'text-state-ok border-state-ok/30 bg-state-ok/10',
    label: 'Success',
  },
  failure: {
    icon: <XCircle className="h-3 w-3" />,
    className: 'text-sev-critical border-sev-critical/30 bg-sev-critical/10',
    label: 'Failure',
  },
  pending: {
    icon: <Clock className="h-3 w-3" />,
    className: 'text-sev-medium border-sev-medium/30 bg-sev-medium/10',
    label: 'Pending',
  },
} as const;

const ACTION_GROUPS: { value: string; label: string }[] = [
  { value: 'all', label: 'All actions' },
  { value: 'scan', label: 'Scans' },
  { value: 'finding', label: 'Findings' },
  { value: 'remediation', label: 'Remediation' },
  { value: 'verification', label: 'Verification' },
  { value: 'report', label: 'Reports' },
  { value: 'asset', label: 'Assets' },
  { value: 'settings', label: 'Settings' },
  { value: 'auth', label: 'Authentication' },
  { value: 'apikey', label: 'API keys' },
];

export function ActivityLogPage(): JSX.Element {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('all');
  const [result, setResult] = useState<ActivityLog['result'] | 'all'>('all');
  const [env, setEnv] = useState<Environment | 'all'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const { push } = useToast();

  const rows = useMemo(
    () =>
      MOCK_ACTIVITY.filter((entry) => {
        if (group !== 'all' && !entry.action.startsWith(group)) return false;
        if (result !== 'all' && entry.result !== result) return false;
        if (env !== 'all' && entry.environment !== env) return false;
        if (search) {
          const needle = search.toLowerCase();
          const hay = [entry.actor, entry.label, entry.target, entry.detail, entry.ip, entry.sessionId].join(' ').toLowerCase();
          if (!hay.includes(needle)) return false;
        }
        return true;
      }),
    [search, group, result, env],
  );

  const failures = MOCK_ACTIVITY.filter((a) => a.result === 'failure').length;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Activity & Audit Log' }]}
        title="Activity & audit log"
        description="Every consequential action in VISTA, with who did it, from where, and what happened. Entries are append-only."
        meta={
          <>
            <DemoBadge label="Demo audit trail" />
            <span className="text-[11px] text-ink-dim">
              {MOCK_ACTIVITY.length} entries · {failures} failure{failures === 1 ? '' : 's'}
            </span>
          </>
        }
        actions={
          <Button
            variant="secondary"
            icon={<Download className="h-3.5 w-3.5" />}
            onClick={() =>
              push({
                tone: 'info',
                title: 'Export queued',
                detail: 'A live deployment streams this from /api/activity/export as signed NDJSON.',
              })
            }
          >
            Export log
          </Button>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        <Panel className="overflow-hidden">
          <PanelHeader
            icon={<ScrollText className="h-4 w-4" />}
            title="Audit trail"
            subtitle="Append-only. Entries cannot be edited or deleted from the console."
            actions={<DemoBadge />}
          />
          <FilterBar
            search={search}
            onSearch={setSearch}
            placeholder="Search by user, action, asset, IP or session…"
            activeCount={[group, result, env].filter((v) => v !== 'all').length}
            onClear={() => {
              setGroup('all');
              setResult('all');
              setEnv('all');
            }}
            right={
              <span className="text-[11px] text-ink-dim">
                {rows.length} of {MOCK_ACTIVITY.length}
              </span>
            }
          >
            <FilterSelect label="Action" value={group} onChange={setGroup} options={ACTION_GROUPS} />
            <FilterSelect
              label="Result"
              value={result}
              onChange={setResult}
              options={[
                { value: 'all', label: 'Any result' },
                { value: 'success', label: 'Success' },
                { value: 'failure', label: 'Failure' },
                { value: 'pending', label: 'Pending' },
              ]}
            />
            <FilterSelect
              label="Environment"
              value={env}
              onChange={setEnv}
              options={[
                { value: 'all', label: 'All environments' },
                { value: 'production', label: 'Production' },
                { value: 'staging', label: 'Staging' },
                { value: 'lab', label: 'Lab' },
              ]}
            />
          </FilterBar>

          {rows.length === 0 ? (
            <EmptyState
              title="No audit entries match these filters"
              description="The log itself is intact — this combination of actor, action and window simply has nothing in it. Widen the range or clear a filter."
              ask="Which audit events are worth reviewing in this workspace?"
            />
          ) : (
            <>
              <div className="hidden md:block">
                <TableShell>
                  <thead>
                    <tr>
                      <Th>Timestamp</Th>
                      <Th>User</Th>
                      <Th>Action</Th>
                      <Th>Asset / target</Th>
                      <Th className="hidden xl:table-cell">Environment</Th>
                      <Th>Result</Th>
                      <Th className="hidden lg:table-cell">IP / session</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((entry) => {
                      const isOpen = expanded === entry.id;
                      const meta = RESULT_META[entry.result];
                      return (
                        <Fragment key={entry.id}>
                          <Tr onClick={() => setExpanded(isOpen ? null : entry.id)} selected={isOpen}>
                            <Td className="whitespace-nowrap" title={absoluteTime(entry.ts)}>
                              <span className="mono block text-[11px] text-ink-muted">
                                {absoluteTime(entry.ts).split(', ')[1] ?? ''}
                              </span>
                              <span className="block text-[10px] text-ink-dim">{timeAgo(entry.ts)}</span>
                            </Td>
                            <Td>
                              <span className="block max-w-[140px] truncate text-[12px] text-ink-muted">{entry.actor}</span>
                              <span className="block text-[10px] capitalize text-ink-dim">{entry.actorRole.replace('-', ' ')}</span>
                            </Td>
                            <Td>
                              <span className="inline-flex items-center gap-2 text-[12px] text-ink">
                                <span className="text-ink-dim">
                                  {ACTION_ICON[entry.action.split('.')[0]] ?? <ScrollText className="h-3.5 w-3.5" />}
                                </span>
                                {entry.label}
                              </span>
                            </Td>
                            <Td className="max-w-[240px]">
                              <span className="block truncate text-[12px] text-ink-muted">{entry.target}</span>
                            </Td>
                            <Td className="hidden xl:table-cell">
                              <Badge size="xs" className={ENV_CLASS[entry.environment]}>
                                {ENV_LABEL[entry.environment]}
                              </Badge>
                            </Td>
                            <Td>
                              <Badge size="xs" className={meta.className}>
                                {meta.icon}
                                {meta.label}
                              </Badge>
                            </Td>
                            <Td className="hidden lg:table-cell">
                              <span className="mono block text-[11px] text-ink-muted">{entry.ip}</span>
                              <span className="mono block text-[10px] text-ink-dim">{entry.sessionId}</span>
                            </Td>
                          </Tr>
                          {isOpen ? (
                            <tr>
                              <td colSpan={7} className="border-b border-hairline/25 bg-canvas-deep/40 px-4 py-3">
                                <div className="flex gap-3">
                                  <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 rotate-90 text-accent" />
                                  <div className="min-w-0 space-y-2">
                                    <p className="max-w-3xl text-[12.5px] leading-relaxed text-ink-muted">{entry.detail}</p>
                                    <dl className="mono flex flex-wrap gap-x-6 gap-y-1 text-[10px] text-ink-dim">
                                      <span>event_id={entry.id}</span>
                                      <span>action={entry.action}</span>
                                      <span>actor_role={entry.actorRole}</span>
                                      <span>ts={entry.ts}</span>
                                      <span>source_ip={entry.ip}</span>
                                      <span>session={entry.sessionId}</span>
                                    </dl>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          ) : null}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </TableShell>
              </div>

              {/* Mobile: expandable cards rather than a squeezed table */}
              <ul className="divide-y divide-hairline/25 md:hidden">
                {rows.map((entry) => {
                  const isOpen = expanded === entry.id;
                  const meta = RESULT_META[entry.result];
                  return (
                    <li key={entry.id}>
                      <button
                        onClick={() => setExpanded(isOpen ? null : entry.id)}
                        data-cursor="target"
                        className="block w-full px-4 py-3 text-left"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="inline-flex items-center gap-2 text-[13px] text-ink">
                            <span className="text-ink-dim">
                              {ACTION_ICON[entry.action.split('.')[0]] ?? <ScrollText className="h-3.5 w-3.5" />}
                            </span>
                            {entry.label}
                          </span>
                          <Badge size="xs" className={meta.className}>
                            {meta.icon}
                          </Badge>
                        </div>
                        <p className="mt-1.5 truncate text-[12px] text-ink-muted">{entry.target}</p>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-ink-dim">
                          <span>{entry.actor}</span>
                          <span>{timeAgo(entry.ts)}</span>
                        </div>
                        <div
                          className={cn(
                            'grid transition-[grid-template-rows] duration-300 ease-swift',
                            isOpen ? 'mt-2 grid-rows-[1fr]' : 'grid-rows-[0fr]',
                          )}
                        >
                          <div className="overflow-hidden">
                            <p className="text-[12px] leading-relaxed text-ink-faint">{entry.detail}</p>
                            <p className="mono mt-1.5 text-[10px] text-ink-dim">
                              {entry.ip} · {entry.sessionId}
                            </p>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          <p className="border-t border-hairline/40 px-4 py-2.5 text-[10px] leading-relaxed text-ink-dim">
            Audit entries are written by the platform and are not editable from the console. In a live deployment they are also
            forwarded to your SIEM, where retention is governed by your own policy.
          </p>
        </Panel>
      </div>
    </div>
  );
}

export type { ActivityAction };
