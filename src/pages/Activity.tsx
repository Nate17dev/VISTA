import { useMemo, useState } from 'react';

import { Activity as ActivityIcon, Download, Search } from 'lucide-react';
import { ActivityTimeline } from '@/components/ActivityTimeline';
import { buildChains, CausalityGraph } from '@/components/CausalityGraph';
import { HudFrame } from '@/components/HudFrame';
import { useActivity } from '@/app/data';
import type { ActivityEvent, EventKind } from '@/lib/types';
import { Button, EmptyState, ErrorState, PageHeader, Segmented, SkeletonRows, Stat } from '@/ui';

const KINDS: { value: EventKind | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'scan', label: 'Scans' },
  { value: 'asset', label: 'Assets' },
  { value: 'ai', label: 'AI' },
  { value: 'remediation', label: 'Remediation' },
  { value: 'verification', label: 'Verification' },
  { value: 'report', label: 'Reports' },
  { value: 'pdf', label: 'PDF scans' },
  { value: 'ops', label: 'Operations' },
  { value: 'recon', label: 'Recon' },
  { value: 'settings', label: 'Settings' },
];

function dayLabel(iso: string | null): string {
  if (!iso) return 'Unknown date';
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86_400_000);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
}

function exportCsv(events: ActivityEvent[]): void {
  const esc = (v: string | null): string => `"${(v ?? '').replace(/"/g, '""')}"`;
  const lines = [
    'time,kind,action,level,actor,message,ref_type,ref_id',
    ...events.map((e) => [e.ts, e.kind, e.action, e.level, e.actor, e.message, e.ref_type, e.ref_id].map(esc).join(',')),
  ];
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `vista-audit-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function ActivityPage(): JSX.Element {
  const [kind, setKind] = useState<EventKind | 'all'>('all');
  const [level, setLevel] = useState<'all' | 'warning' | 'error'>('all');
  const [query, setQuery] = useState('');
  const activity = useActivity(1000, kind === 'all' ? undefined : kind);
  const chains = useMemo(() => buildChains(activity.data ?? []), [activity.data]);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const events = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (activity.data ?? []).filter(
      (e) => (level === 'all' || e.level === level || (level === 'warning' && e.level === 'error')) && (!q || [e.message, e.actor, e.action].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [activity.data, level, query]);

  const groups = useMemo(() => {
    const out: { day: string; events: ActivityEvent[] }[] = [];
    for (const e of events) {
      const day = dayLabel(e.ts);
      if (out[out.length - 1]?.day !== day) out.push({ day, events: [] });
      out[out.length - 1].events.push(e);
    }
    return out;
  }, [events]);

  const all = activity.data ?? [];
  const today = all.filter((e) => dayLabel(e.ts) === 'Today').length;
  const problems = all.filter((e) => e.level !== 'info').length;
  const people = new Set(all.map((e) => e.actor).filter(Boolean)).size;

  return (
    <>
      <PageHeader
        eyebrow="Evidence · audit"
        title="Activity"
        description="Who did what, to which record, and when: registrations, authorizations, scans, AI requests, approvals, executions and re-tests."
        icon={<ActivityIcon className="h-5 w-5" />}
        actions={
          <Button icon={<Download className="h-4 w-4" />} disabled={!events.length} onClick={() => exportCsv(events)}>
            Export CSV
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat index={0} label="Events" value={all.length} loading={activity.loading} sub={kind === 'all' ? 'most recent 1,000' : `kind: ${kind}`} />
        <Stat index={1} label="Today" value={today} loading={activity.loading} />
        <Stat index={2} label="Warnings & errors" value={problems} tone={problems ? 'warn' : 'default'} loading={activity.loading} />
        <Stat index={3} label="People" value={people} loading={activity.loading} sub="named in the log" />
      </div>

      {!activity.loading && !activity.error && (activity.data?.length ?? 0) > 0 && (
        <HudFrame className="mt-5 overflow-hidden">
          <CausalityGraph events={activity.data ?? []} chains={chains.chains} byEvent={chains.byEvent} selectedId={selectedEventId} onSelect={setSelectedEventId} />
        </HudFrame>
      )}

      <HudFrame className="mt-5 overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
          <div className="max-w-full overflow-x-auto">
            <Segmented label="Event type" value={kind} onChange={setKind} options={KINDS} />
          </div>
          <Segmented
            label="Level"
            value={level}
            onChange={setLevel}
            options={[
              { value: 'all', label: 'All levels' },
              { value: 'warning', label: 'Warnings' },
              { value: 'error', label: 'Errors' },
            ]}
          />
          <label className="ml-auto flex h-8 w-full items-center gap-2 rounded-lg border border-line-strong bg-canvas/60 px-2.5 focus-within:border-accent/50 sm:w-56">
            <Search className="h-3.5 w-3.5 text-ink-faint" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Message or person" aria-label="Filter events" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-ink-faint" />
          </label>
        </div>
        {activity.loading ? (
          <SkeletonRows rows={10} />
        ) : activity.error ? (
          <ErrorState error={activity.error} onRetry={activity.refresh} />
        ) : events.length === 0 ? (
          <EmptyState title={all.length ? 'No events match' : 'No activity recorded'} body={all.length ? undefined : 'Every registration, scan, AI request, approval and re-test is recorded here.'} />
        ) : (
          <div className="px-3 py-4 sm:px-5">
            {groups.map((g) => (
              <section key={g.day} className="mb-6 last:mb-0">
                <h3 className="sticky top-0 z-10 mb-1 bg-panel/95 py-1 font-mono text-[10.5px] uppercase tracking-[0.16em] text-ink-faint backdrop-blur">{g.day}</h3>
                <ActivityTimeline events={g.events} />
              </section>
            ))}
          </div>
        )}
      </HudFrame>
    </>
  );
}
