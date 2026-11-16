import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, CheckCircle2, XCircle, Clock, Ban, Activity } from 'lucide-react';
import { PageHeader } from '@/layouts/PageHeader';
import { FilterBar, FilterSelect } from '@/components/common/FilterBar';
import { Panel, PanelHeader, TableShell, Th, Td, Tr, Badge, LinkButton, DemoBadge, EmptyState, ProgressBar } from '@/components/ui';
import { MOCK_SCANS, SCAN_TYPE_PRESETS } from '@/services/mock/scans';
import { ENV_CLASS, ENV_LABEL, SEVERITY_DOT } from '@/utils/severity';
import { timeAgo, duration, absoluteTime } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { Scan, ScanStatus } from '@/types';

const STATUS_META: Record<ScanStatus, { label: string; icon: JSX.Element; className: string }> = {
  running: { label: 'Scanning', icon: <Activity className="h-3 w-3" />, className: 'text-accent border-accent/30 bg-accent/10' },
  queued: {
    label: 'Queued',
    icon: <Clock className="h-3 w-3" />,
    className: 'text-sev-medium border-sev-medium/30 bg-sev-medium/10',
  },
  completed: {
    label: 'Completed',
    icon: <CheckCircle2 className="h-3 w-3" />,
    className: 'text-state-ok border-state-ok/30 bg-state-ok/10',
  },
  failed: {
    label: 'Failed',
    icon: <XCircle className="h-3 w-3" />,
    className: 'text-sev-critical border-sev-critical/30 bg-sev-critical/10',
  },
  cancelled: {
    label: 'Cancelled',
    icon: <Ban className="h-3 w-3" />,
    className: 'text-ink-faint border-hairline/60 bg-white/[0.04]',
  },
};

export function Scans(): JSX.Element {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<ScanStatus | 'all'>('all');
  const [type, setType] = useState<Scan['type'] | 'all'>('all');

  const filtered = useMemo(
    () =>
      MOCK_SCANS.filter((scan) => {
        if (status !== 'all' && scan.status !== status) return false;
        if (type !== 'all' && scan.type !== type) return false;
        if (search) {
          const needle = search.toLowerCase();
          if (![scan.reference, scan.assetName, scan.assetHost, scan.triggeredBy].join(' ').toLowerCase().includes(needle))
            return false;
        }
        return true;
      }),
    [search, status, type],
  );

  const running = MOCK_SCANS.filter((s) => s.status === 'running');
  const queued = MOCK_SCANS.filter((s) => s.status === 'queued');

  return (
    <div>
      <PageHeader
        stage="scan"
        crumbs={[{ label: 'Scans' }]}
        title="Scans"
        description="Every scan VISTA has run or queued, with the pipeline state and what each one found."
        meta={
          <>
            <DemoBadge label="Demo scan history" />
            <span className="text-[11px] text-ink-dim">
              {running.length} running · {queued.length} queued · {MOCK_SCANS.length} total
            </span>
          </>
        }
        actions={
          <LinkButton to="/scans/configure" variant="primary" icon={<Play className="h-3.5 w-3.5" />}>
            Configure scan
          </LinkButton>
        }
      />

      <div className="space-y-4 p-4 md:p-6">
        {/* In-flight strip */}
        {running.length || queued.length ? (
          <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {[...running, ...queued].map((scan) => (
              <Link
                key={scan.id}
                to={`/scans/${scan.id}`}
                data-cursor="target"
                className="panel accent group relative overflow-hidden px-4 py-3.5 transition-colors hover:border-accent/30"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="mono text-[13px] font-semibold text-ink">{scan.reference}</span>
                      <Badge size="xs" className={STATUS_META[scan.status].className}>
                        {scan.status === 'running' ? (
                          <span className="relative flex h-1.5 w-1.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70 motion-optional" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                          </span>
                        ) : (
                          STATUS_META[scan.status].icon
                        )}
                        {STATUS_META[scan.status].label}
                      </Badge>
                      <Badge size="xs" className={ENV_CLASS[scan.environment]}>
                        {ENV_LABEL[scan.environment]}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-[12px] text-ink-muted">{scan.assetName}</p>
                    <p className="mono truncate text-[10px] text-ink-dim">{scan.assetHost}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="mono text-[18px] font-semibold text-accent">{scan.progress}%</p>
                    <p className="text-[10px] text-ink-dim">{SCAN_TYPE_PRESETS[scan.type].label}</p>
                  </div>
                </div>
                <ProgressBar value={scan.progress} animated={scan.status === 'running'} className="mt-3" />
                <p className="mt-2 text-[11px] text-ink-faint">
                  {scan.status === 'running'
                    ? `Current phase: ${scan.phases.find((p) => p.status === 'active')?.label ?? '—'} · elapsed ${duration(scan.elapsedSec)}`
                    : `Waiting for a scanner slot · triggered by ${scan.triggeredBy}`}
                </p>
              </Link>
            ))}
          </section>
        ) : null}

        <Panel className="overflow-hidden">
          <PanelHeader title="Scan history" subtitle="Newest first" actions={<DemoBadge />} />
          <FilterBar
            search={search}
            onSearch={setSearch}
            placeholder="Search by reference, asset or operator…"
            activeCount={[status, type].filter((v) => v !== 'all').length}
            onClear={() => {
              setStatus('all');
              setType('all');
            }}
            right={
              <span className="text-[11px] text-ink-dim">
                {filtered.length} of {MOCK_SCANS.length}
              </span>
            }
          >
            <FilterSelect
              label="Status"
              value={status}
              onChange={setStatus}
              options={[
                { value: 'all', label: 'Any status' },
                { value: 'running', label: 'Running' },
                { value: 'queued', label: 'Queued' },
                { value: 'completed', label: 'Completed' },
                { value: 'failed', label: 'Failed' },
                { value: 'cancelled', label: 'Cancelled' },
              ]}
            />
            <FilterSelect
              label="Type"
              value={type}
              onChange={setType}
              options={[
                { value: 'all', label: 'Any profile' },
                { value: 'quick', label: 'Quick' },
                { value: 'standard', label: 'Standard' },
                { value: 'deep', label: 'Deep' },
                { value: 'custom', label: 'Custom' },
              ]}
            />
          </FilterBar>

          {filtered.length === 0 ? (
            <EmptyState
              title="No scans match these filters"
              description="Nothing in scan history fits this status and type. A gap here is not the same as a clean result."
              ask="Where are the coverage gaps in our scan history?"
            />
          ) : (
            <>
              <div className="hidden md:block">
                <TableShell>
                  <thead>
                    <tr>
                      <Th>Scan</Th>
                      <Th>Asset</Th>
                      <Th>Profile</Th>
                      <Th>Status</Th>
                      <Th className="hidden xl:table-cell">Findings</Th>
                      <Th align="right" className="hidden lg:table-cell">
                        Duration
                      </Th>
                      <Th align="right">Started</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((scan) => (
                      <Tr key={scan.id}>
                        <Td>
                          <Link to={`/scans/${scan.id}`} data-cursor="action" className="group/link block">
                            <span className="mono block text-[12px] text-ink transition-colors group-hover/link:text-accent">
                              {scan.reference}
                            </span>
                            <span className="block text-[10px] text-ink-dim">{scan.triggeredBy}</span>
                          </Link>
                        </Td>
                        <Td>
                          <Link
                            to={`/assets/${scan.assetId}`}
                            data-cursor="action"
                            className="block max-w-[200px] truncate text-[12px] hover:text-accent"
                          >
                            {scan.assetName}
                          </Link>
                          <Badge size="xs" className={cn('mt-1', ENV_CLASS[scan.environment])}>
                            {ENV_LABEL[scan.environment]}
                          </Badge>
                        </Td>
                        <Td className="text-[12px]">{SCAN_TYPE_PRESETS[scan.type].label}</Td>
                        <Td>
                          <div className="space-y-1.5">
                            <Badge size="xs" className={STATUS_META[scan.status].className}>
                              {STATUS_META[scan.status].icon}
                              {STATUS_META[scan.status].label}
                            </Badge>
                            {scan.status === 'running' || scan.status === 'failed' || scan.status === 'cancelled' ? (
                              <ProgressBar
                                value={scan.progress}
                                height="h-1"
                                tone={scan.status === 'failed' ? 'bad' : scan.status === 'cancelled' ? 'warn' : 'accent'}
                                animated={scan.status === 'running'}
                                className="w-24"
                              />
                            ) : null}
                          </div>
                        </Td>
                        <Td className="hidden xl:table-cell">
                          <FindingChips scan={scan} />
                        </Td>
                        <Td align="right" className="mono hidden text-[12px] lg:table-cell">
                          {scan.elapsedSec ? duration(scan.elapsedSec) : '—'}
                        </Td>
                        <Td align="right" className="text-[11px]" title={absoluteTime(scan.startedAt)}>
                          {timeAgo(scan.startedAt)}
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </TableShell>
              </div>

              <ul className="divide-y divide-hairline/25 md:hidden">
                {filtered.map((scan) => (
                  <li key={scan.id}>
                    <Link to={`/scans/${scan.id}`} data-cursor="target" className="block px-4 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="mono text-[13px] text-ink">{scan.reference}</span>
                        <Badge size="xs" className={STATUS_META[scan.status].className}>
                          {STATUS_META[scan.status].icon}
                          {STATUS_META[scan.status].label}
                        </Badge>
                      </div>
                      <p className="mt-1 truncate text-[12px] text-ink-muted">{scan.assetName}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <FindingChips scan={scan} />
                        <span className="text-[10px] text-ink-dim">{timeAgo(scan.startedAt)}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}

function FindingChips({ scan }: { scan: Scan }): JSX.Element {
  const entries = (['critical', 'high', 'medium', 'low'] as const).filter((sev) => scan.findingCounts[sev] > 0);
  if (entries.length === 0) return <span className="text-[11px] text-ink-dim">None</span>;
  return (
    <span className="flex items-center gap-2.5">
      {entries.map((sev) => (
        <span key={sev} className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
          <span className={cn('h-1.5 w-1.5 rounded-full', SEVERITY_DOT[sev])} />
          {scan.findingCounts[sev]}
        </span>
      ))}
    </span>
  );
}
