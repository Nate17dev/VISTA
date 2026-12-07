import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Search, X } from 'lucide-react';
import { eventLink } from '@/components/ActivityTimeline';
import { buildChains, CausalityGraph, clockHM, eventColor, LANE_LABEL, laneOf, statusOf, type Chain, type EventStatus, type Lane } from '@/components/CausalityGraph';
import { DemoNote } from '@/components/DemoNote';
import { ACTIVITY_POLL_MS, useActivity } from '@/app/data';
import { cn, timeAgo } from '@/lib/format';
import type { ActivityEvent } from '@/lib/types';
import { Button, EmptyState, ErrorState, HeaderChip, PageHeader, SkeletonRows } from '@/ui';

/* Activity (design/references 12): the audit log as a causal graph.
 * An arc joins events about the same record (scan, finding, remediation) in
 * the order VISTA recorded them. The log stores no "caused by" link between
 * different records, so none is drawn or listed: the table's FOLLOWS column
 * is the previous event on the same record. */

type LaneFilter = 'all' | 'findings' | 'ai' | 'remediation' | 'failures';

const GRAPH_EVENTS = 24;

function exportCsv(events: ActivityEvent[]): void {
  const esc = (v: string | null): string => `"${(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    ['time', 'kind', 'action', 'level', 'message', 'actor', 'ref_type', 'ref_id'].join(','),
    ...events.map((e) => [e.ts, e.kind, e.action, e.level, e.message, e.actor, e.ref_type, e.ref_id].map(esc).join(',')),
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `vista-activity-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const STATUS_PILL: Record<EventStatus, string> = {
  ok: 'border-ok/40 text-ok',
  logged: 'border-line-strong text-ink-muted',
  failed: 'border-sev-critical/40 bg-sev-critical/[0.14] text-sev-critical',
};

const CATEGORY: Record<string, string> = {
  scan: 'Scan',
  verification: 'Verify',
  remediation: 'Remediation',
  ai: 'AI',
  report: 'Report',
  asset: 'Asset',
  recon: 'Recon',
  settings: 'Settings',
  pdf: 'PDF',
  ops: 'Operations',
};

const category = (e: ActivityEvent): string => (e.kind === 'remediation' && e.action === 'approved' ? 'Approval' : CATEGORY[e.kind] ?? e.kind);

function useTick(): void {
  const [, set] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => set((n) => n + 1), 5000);
    return () => window.clearInterval(t);
  }, []);
}

export function ActivityPage(): JSX.Element {
  const [live, setLive] = useState(true);
  const activity = useActivity(1000, undefined, live);
  useTick();
  const all = activity.data ?? [];
  const chains = useMemo(() => buildChains(all), [all]);
  const [lane, setLane] = useState<LaneFilter>('all');
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [level, setLevel] = useState('all');
  const [actor, setActor] = useState('all');
  const [status, setStatus] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const inLane = (e: ActivityEvent, l: LaneFilter): boolean =>
    l === 'all' ? true : l === 'failures' ? e.level === 'error' : laneOf(e) === (l as Lane);
  const counts = useMemo(
    () => ({
      all: all.length,
      findings: all.filter((e) => laneOf(e) === 'findings').length,
      ai: all.filter((e) => laneOf(e) === 'ai').length,
      remediation: all.filter((e) => laneOf(e) === 'remediation').length,
      failures: all.filter((e) => e.level === 'error').length,
    }),
    [all],
  );
  // The graph shows the most recent stretch of the log, like the reference's ~90-minute window.
  const graphEvents = useMemo(() => all.filter((e) => inLane(e, lane)).slice(0, GRAPH_EVENTS), [all, lane]);
  // Until the operator picks one, show the latest event whose record has a chain of events.
  const fallback = useMemo(() => all.find((e) => (chains.byEvent.get(e.id)?.events.length ?? 0) >= 3) ?? null, [all, chains]);
  const selected = selectedId === null ? fallback : all.find((e) => e.id === selectedId) ?? null;
  const chain: Chain | null = selected ? chains.byEvent.get(selected.id) ?? null : null;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(
      (e) =>
        inLane(e, lane) &&
        (cat === 'all' || category(e) === cat) &&
        (level === 'all' || e.level === level) &&
        (actor === 'all' || (e.actor ?? '—') === actor) &&
        (status === 'all' || statusOf(e) === status) &&
        (!selectedId || !chain || chain.events.some((c) => c.id === e.id)) &&
        (!q || [e.message, e.actor, e.ref_id, e.id].some((v) => v?.toLowerCase().includes(q))),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, lane, cat, level, actor, status, query, chain]);

  const previous = (e: ActivityEvent): ActivityEvent | null => {
    const c = chains.byEvent.get(e.id);
    if (!c) return null;
    const i = c.events.findIndex((x) => x.id === e.id);
    return i > 0 ? c.events[i - 1] : null;
  };

  const times = all.map((e) => e.ts).filter((t): t is string => Boolean(t)).sort();
  const range = times.length ? `${clockHM(times[Math.max(0, times.length - 80)])} → ${clockHM(times[times.length - 1])}` : '—';
  const categories = [...new Set(all.map(category))].sort();
  const actors = [...new Set(all.map((e) => e.actor ?? '—'))].sort();

  return (
    <>
      <PageHeader
        title="Activity"
        description="Audit trail as a causal graph · arcs connect events about the same record, in the order they were recorded"
        actions={
          <>
            <Button disabled={!rows.length} onClick={() => exportCsv(rows)}>
              Export CSV
            </Button>
            <Button onClick={() => setLive((l) => !l)} aria-pressed={!live}>
              {live ? 'Pause live' : 'Resume live'}
            </Button>
          </>
        }
        aside={
          <>
            <HeaderChip active={live}>
              <span className={cn('h-[5px] w-[5px] rounded-full', live ? 'bg-accent' : 'bg-ink-faint')} aria-hidden />
              {live ? `Live · polls every ${ACTIVITY_POLL_MS / 1000} s` : 'Paused'}
            </HeaderChip>
            <HeaderChip>last event {times.length ? timeAgo(times[times.length - 1]) : '—'}</HeaderChip>
          </>
        }
      />

      <div className="grid gap-[13px] xl:grid-cols-[minmax(0,1fr)_310px]">
        <section className="card relative flex h-[456px] flex-col overflow-hidden px-[15px] pb-[10px] pt-[11px]" aria-label="Causality arcs">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="panel-title">Causality arcs</h2>
              <p className="panel-sub mt-[3px]">{range} · highlighted chain = events on the selected event&apos;s record</p>
            </div>
            <div className="flex gap-[6px]" role="group" aria-label="Filter by lane">
              {(
                [
                  ['all', 'All'],
                  ['findings', 'Findings'],
                  ['ai', 'AI'],
                  ['remediation', 'Remediation'],
                  ['failures', 'Failures'],
                ] as [LaneFilter, string][]
              ).map(([v, l]) => (
                <HeaderChip key={v} active={lane === v} onClick={() => setLane(v)}>
                  {l} {counts[v]}
                </HeaderChip>
              ))}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-hidden pt-[4px]">
            {activity.loading ? (
              <SkeletonRows rows={8} />
            ) : activity.error && !activity.data ? (
              <ErrorState error={activity.error} onRetry={activity.refresh} />
            ) : (
              <CausalityGraph events={graphEvents} chains={chains.chains} byEvent={chains.byEvent} selectedId={selected?.id ?? null} onSelect={setSelectedId} />
            )}
          </div>
          <div className="flex justify-end">
            <DemoNote />
          </div>
        </section>
        <SelectedEvent event={selected} chain={chain} />
      </div>

      <section className="card mt-[13px] flex h-[44px] items-center gap-[8px] px-[13px]" aria-label="Filters">
        <label className="flex h-[26px] w-[250px] items-center gap-[6px] rounded-[5px] border border-line-strong bg-canvas/40 px-[8px]">
          <Search className="h-[11px] w-[11px] text-ink-faint" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Filter events, IDs, actors..." aria-label="Filter events" className="min-w-0 flex-1 bg-transparent text-[10.5px] outline-none placeholder:text-ink-faint" />
        </label>
        <FilterSelect label="Category" value={cat} onChange={setCat} options={categories} />
        <FilterSelect label="Severity" value={level} onChange={setLevel} options={['info', 'warning', 'error']} />
        <FilterSelect label="Actor" value={actor} onChange={setActor} options={actors} />
        <FilterSelect label="Status" value={status} onChange={setStatus} options={['ok', 'logged', 'failed']} />
        {selectedId && chain && (
          <span className="ml-auto rounded-[3px] bg-elevated px-[7px] text-[9.5px] leading-[18px] text-ink-muted">
            chain {chain.name} · {chain.events.length} events selected
          </span>
        )}
        <Button
          size="sm"
          className={selectedId && chain ? '' : 'ml-auto'}
          onClick={() => {
            setSelectedId(null);
            setQuery('');
            setCat('all');
            setLevel('all');
            setActor('all');
            setStatus('all');
            setLane('all');
          }}
        >
          Clear
        </Button>
      </section>

      <section className="card mt-[13px] overflow-hidden px-[15px]" aria-label="Events">
        <div className="grid grid-cols-[58px_92px_minmax(0,1fr)_116px_290px_70px] pb-[7px] pt-[11px]" aria-hidden>
          <span className="th">Time</span>
          <span className="th">Category</span>
          <span className="th">Event</span>
          <span className="th">Actor</span>
          <span className="th" title="The previous event recorded for the same scan, finding or remediation. The audit log stores no cross-record cause.">
            Follows
          </span>
          <span className="th text-right">Status</span>
        </div>
        {activity.loading ? (
          <SkeletonRows rows={6} />
        ) : rows.length === 0 ? (
          <EmptyState title={all.length ? 'No events match' : 'No activity recorded'} body={all.length ? undefined : 'Every registration, scan, AI request, approval and re-test is recorded here.'} />
        ) : (
          <ul className="max-h-[262px] overflow-y-auto">
            {rows.slice(0, 300).map((e) => {
              const prev = previous(e);
              const st = statusOf(e);
              return (
                <li key={e.id}>
                  <button
                    onClick={() => setSelectedId(e.id === selectedId ? null : e.id)}
                    className={cn('grid h-[28.4px] w-full grid-cols-[58px_92px_minmax(0,1fr)_116px_290px_70px] items-center border-t border-line/70 text-left text-[11px] hover:bg-raised/40', e.id === selectedId && 'bg-raised/50')}
                  >
                    <span className="font-mono text-[10px] text-ink-muted">{clockHM(e.ts)}</span>
                    <span className="flex items-center gap-[6px] text-ink">
                      <span className="h-[6px] w-[6px] rounded-full" style={{ background: eventColor(e) }} aria-hidden />
                      {category(e)}
                    </span>
                    <span className={cn('truncate pr-2', e.level === 'error' ? 'text-sev-critical' : 'text-ink')}>{e.message}</span>
                    <span className="truncate text-ink">{e.actor ?? 'VISTA'}</span>
                    <span className="truncate pr-2 text-ink-muted">{prev ? `← ${prev.message}` : '—'}</span>
                    <span className="text-right">
                      <span className={cn('inline-flex h-[15px] items-center rounded-[3px] border px-[5px] text-[9px]', STATUS_PILL[st])}>{st}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }): JSX.Element {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-[26px] rounded-[5px] border border-line-strong bg-canvas/40 px-[8px] text-[10.5px] text-ink outline-none focus:border-accent/50"
    >
      <option value="all">{label} ▾</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function SelectedEvent({ event: e, chain }: { event: ActivityEvent | null; chain: Chain | null }): JSX.Element {
  if (!e) {
    return (
      <aside className="card flex h-[456px] flex-col px-[15px] py-[14px] text-[11px] text-ink-faint" aria-label="Selected event">
        <p className="panel-title">Selected event</p>
        <p className="mt-[10px]">Select a node or a row to see the event and the chain of events on the same record.</p>
      </aside>
    );
  }
  const st = statusOf(e);
  const link = eventLink(e);
  return (
    <aside className={cn('card flex h-[456px] flex-col px-[15px] pb-[13px] pt-[13px]', st === 'ok' ? 'border-ok/50' : st === 'failed' ? 'border-sev-critical/60' : '')} aria-label="Selected event">
      <div className="flex items-center justify-between">
        <span className={cn('inline-flex items-center gap-[4px] rounded-[3px] border px-[6px] text-[9px] uppercase leading-[16px]', STATUS_PILL[st])}>
          {st === 'ok' ? <Check className="h-[10px] w-[10px]" /> : st === 'failed' ? <X className="h-[10px] w-[10px]" /> : null}
          {e.action.replace(/_/g, ' ')}
        </span>
        <span className="font-mono text-[9.5px] text-ink-muted">
          {clockHM(e.ts)} · #{e.id.slice(0, 8)}
        </span>
      </div>
      <h2 className="mt-[10px] text-[15px] font-semibold leading-[20px] text-ink">{e.message}</h2>
      <p className="mt-[6px] text-[10.5px] text-ink-muted">
        {LANE_LABEL[laneOf(e)]} event{e.ref_type ? ` on ${e.ref_type} ${e.ref_id?.slice(0, 12)}` : ''}
      </p>
      <p className="panel-title mt-[14px]">{chain ? `Chain ${chain.name} · ${chain.events.length} events on this record` : 'No other events on this record'}</p>
      <ol className="mt-[8px] min-h-0 flex-1 space-y-[6px] overflow-y-auto">
        {(chain?.events ?? [e]).map((c) => (
          <li key={c.id} className="flex items-center gap-[8px] text-[10.5px]">
            <span className="h-[7px] w-[7px] shrink-0 rounded-full" style={{ background: eventColor(c) }} aria-hidden />
            <span className={cn('min-w-0 flex-1 truncate', c.id === e.id ? 'text-accent' : 'text-ink')}>{c.message}</span>
            <span className="font-mono text-[9px] text-ink-faint">{clockHM(c.ts)}</span>
          </li>
        ))}
      </ol>
      <div className="mt-[10px] rounded-[5px] border border-line-strong px-[10px] py-[7px] text-[9.5px] text-ink-muted">
        Actor <span className="text-ink">{e.actor ?? 'VISTA'}</span> · Source <span className="text-ink">audit log</span>
      </div>
      <div className="mt-[12px] grid grid-cols-2 gap-[8px]">
        {link ? (
          <Link to={link} className="flex h-[30px] items-center justify-center rounded-[6px] bg-primary text-[12px] text-white shadow-glow-primary hover:bg-primary-soft">
            Open {e.ref_type === 'recon_range' || e.ref_type === 'recon_sweep' ? 'range' : e.ref_type ?? 'record'}
          </Link>
        ) : (
          <span />
        )}
        <Link to="/scans" className="flex h-[30px] items-center justify-center rounded-[6px] border border-line-strong text-[12px] text-ink hover:border-accent/40">
          Open scans
        </Link>
      </div>
    </aside>
  );
}
