import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BrainCircuit, Cpu, FileSearch, FileText, Grid3x3, Radar, Settings2, ShieldCheck, Target, Wand2, type LucideIcon } from 'lucide-react';
import { eventLink } from '@/components/ActivityTimeline';
import { ACCENT_HEX, AI_HEX, cn, formatClock, timeAgo } from '@/lib/format';
import type { ActivityEvent, EventKind } from '@/lib/types';
import { Button } from '@/ui';

const KIND_ICON: Record<EventKind, LucideIcon> = {
  asset: Target,
  scan: Radar,
  verification: ShieldCheck,
  ai: BrainCircuit,
  remediation: Wand2,
  settings: Settings2,
  report: FileText,
  pdf: FileSearch,
  ops: Cpu,
  recon: Grid3x3,
};

const KIND_LABEL: Record<EventKind, string> = {
  asset: 'Assets',
  scan: 'Scans',
  verification: 'Verification',
  ai: 'AI',
  remediation: 'Remediation',
  settings: 'Settings',
  report: 'Reports',
  pdf: 'PDF scans',
  ops: 'Operations',
  recon: 'Recon',
};

/** A fixed, readable row order - only kinds actually present in the data get a lane. */
const LANE_ORDER: EventKind[] = ['recon', 'scan', 'verification', 'ai', 'remediation', 'report', 'pdf', 'asset', 'ops', 'settings'];

const NEUTRAL = '#7d7d88';

function dotColor(e: ActivityEvent): string {
  if (e.level === 'error') return '#ff5c5c';
  if (e.level === 'warning') return '#f5c451';
  if (e.kind === 'ai') return AI_HEX;
  if (e.action === 'fixed' || e.action === 'completed' || e.action === 'approved' || e.action === 'verified') return '#3ecf8e';
  return NEUTRAL;
}

interface Chain {
  key: string;
  refType: string;
  refId: string;
  events: ActivityEvent[]; // chronological
}

const MAX_WINDOW = 60;

/**
 * The audit log as a causal graph: events that share a ref_type+ref_id (the
 * same scan, finding, or remediation record) are one real chain - VISTA
 * already enforces their order (e.g. a remediation's proposed -> approved ->
 * applied -> verify started -> verify result). No edge is drawn between
 * events that aren't provably about the same record.
 */
export function CausalityGraph({ events, onOpen }: { events: ActivityEvent[]; onOpen?: (to: string) => void }): JSX.Element {
  const [activeKinds, setActiveKinds] = useState<Set<EventKind> | null>(null); // null = all
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const svgWrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);

  // The viewBox must match real pixel dimensions - a 0..100 viewBox stretched
  // with preserveAspectRatio="none" scales x and y independently, which
  // turns circles into ellipses and garbles text. Measuring the real width
  // keeps the coordinate system uniform.
  useLayoutEffect(() => {
    const el = svgWrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(200, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const windowed = useMemo(() => {
    const withTs = events.filter((e) => e.ts).slice(0, MAX_WINDOW);
    return [...withTs].sort((a, b) => new Date(a.ts as string).getTime() - new Date(b.ts as string).getTime());
  }, [events]);

  const lanes = useMemo(() => LANE_ORDER.filter((k) => windowed.some((e) => e.kind === k)), [windowed]);

  const chains = useMemo(() => {
    const byKey = new Map<string, ActivityEvent[]>();
    for (const e of windowed) {
      if (!e.ref_type || !e.ref_id) continue;
      const key = `${e.ref_type}:${e.ref_id}`;
      (byKey.get(key) ?? byKey.set(key, []).get(key)!).push(e);
    }
    const out: Chain[] = [];
    for (const [key, list] of byKey) {
      if (list.length < 2) continue;
      out.push({ key, refType: list[0].ref_type as string, refId: list[0].ref_id as string, events: list });
    }
    return out;
  }, [windowed]);

  const chainByEventId = useMemo(() => {
    const map = new Map<string, Chain>();
    for (const c of chains) for (const e of c.events) map.set(e.id, c);
    return map;
  }, [chains]);

  const selectedChain = selectedId ? chainByEventId.get(selectedId) ?? null : null;
  const selectedEvent = selectedId ? windowed.find((e) => e.id === selectedId) ?? null : null;

  const minT = windowed[0] ? new Date(windowed[0].ts as string).getTime() : 0;
  const maxT = windowed[windowed.length - 1] ? new Date(windowed[windowed.length - 1].ts as string).getTime() : 0;
  const span = Math.max(1, maxT - minT);
  const PAD = 12;
  const xOf = (e: ActivityEvent): number => PAD + ((new Date(e.ts as string).getTime() - minT) / span) * (width - PAD * 2);

  const visible = (e: ActivityEvent): boolean => !activeKinds || activeKinds.has(e.kind);

  const laneY = (k: EventKind): number => lanes.indexOf(k) * 34 + 20;
  const graphHeight = Math.max(lanes.length * 34 + 16, 60);

  const toggleKind = (k: EventKind | 'all'): void => {
    if (k === 'all') return setActiveKinds(null);
    setActiveKinds((prev) => {
      const next = new Set(prev ?? lanes);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  if (windowed.length === 0) {
    return <p className="p-5 text-xs text-ink-faint">No timestamped events yet - the causality graph appears once activity is recorded.</p>;
  }

  return (
    <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_280px]">
      <div className="min-w-0 border-b border-line p-4 lg:border-b-0 lg:border-r">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-2xs uppercase tracking-[0.14em] text-ink-faint">
            Causality arcs · {formatClock(windowed[0].ts)} → {formatClock(windowed[windowed.length - 1].ts)} · arcs connect events proven to share one record
          </p>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by event type">
            <button
              onClick={() => toggleKind('all')}
              className={cn('rounded-full border px-2 py-0.5 text-2xs', !activeKinds ? 'border-accent/50 bg-accent/10 text-accent-soft' : 'border-line-strong text-ink-faint hover:text-ink')}
            >
              All {windowed.length}
            </button>
            {lanes.map((k) => (
              <button
                key={k}
                onClick={() => toggleKind(k)}
                className={cn(
                  'rounded-full border px-2 py-0.5 text-2xs',
                  !activeKinds || activeKinds.has(k) ? 'border-accent/50 bg-accent/10 text-accent-soft' : 'border-line-strong text-ink-faint hover:text-ink',
                )}
              >
                {KIND_LABEL[k]} {windowed.filter((e) => e.kind === k).length}
              </button>
            ))}
          </div>
        </div>

        <div ref={svgWrapRef}>
        <svg viewBox={`0 0 ${width} ${graphHeight}`} className="h-auto w-full" style={{ height: graphHeight }} role="img" aria-label="Events over time, arcs showing causal chains">
          {lanes.map((k, i) => (
            <g key={k}>
              <line x1={0} x2={width} y1={i * 34 + 20} y2={i * 34 + 20} stroke="currentColor" className="text-line" strokeWidth={1} />
              <text x={4} y={i * 34 + 12} className="fill-ink-faint" style={{ fontSize: 9, letterSpacing: '0.04em' }}>
                {KIND_LABEL[k].toUpperCase()}
              </text>
            </g>
          ))}

          {chains.map((c) => {
            const dimmed = selectedChain ? selectedChain.key !== c.key : false;
            return (
              <g key={c.key} opacity={dimmed ? 0.18 : 1}>
                {c.events.slice(1).map((e, i) => {
                  const prev = c.events[i];
                  if (!visible(prev) && !visible(e)) return null;
                  const x1 = xOf(prev);
                  const x2 = xOf(e);
                  const y1 = laneY(prev.kind);
                  const y2 = laneY(e.kind);
                  const midY = Math.min(y1, y2) - 10 - Math.min(28, Math.abs(x2 - x1) * 0.12);
                  const active = selectedChain?.key === c.key;
                  return (
                    <path
                      key={e.id}
                      d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${midY} ${x2} ${y2}`}
                      fill="none"
                      stroke={active ? ACCENT_HEX : NEUTRAL}
                      strokeWidth={active ? 1.6 : 1}
                    />
                  );
                })}
              </g>
            );
          })}

          {windowed.map((e) => {
            if (!visible(e)) return null;
            const x = xOf(e);
            const y = laneY(e.kind);
            const inSelectedChain = selectedChain?.events.some((c) => c.id === e.id);
            const isSelected = e.id === selectedId;
            return (
              <circle
                key={e.id}
                cx={x}
                cy={y}
                r={isSelected ? 5 : 3.5}
                fill={dotColor(e)}
                stroke={isSelected ? '#fff' : inSelectedChain ? ACCENT_HEX : 'none'}
                strokeWidth={isSelected || inSelectedChain ? 1.5 : 0}
                opacity={selectedChain && !inSelectedChain ? 0.3 : 1}
                className="cursor-pointer"
                onClick={() => setSelectedId(e.id === selectedId ? null : e.id)}
              >
                <title>
                  {formatClock(e.ts)} · {e.message}
                </title>
              </circle>
            );
          })}
        </svg>
        </div>
      </div>

      <div className="min-w-0 p-4">
        {selectedEvent ? (
          <>
            <p className="font-mono text-2xs text-ink-faint">
              {formatClock(selectedEvent.ts)} · {timeAgo(selectedEvent.ts)}
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-ink">{selectedEvent.message}</p>
            <p className="mt-0.5 text-2xs text-ink-faint">
              {selectedEvent.kind} · {selectedEvent.action.replace(/_/g, ' ')}
              {selectedEvent.actor ? ` · ${selectedEvent.actor}` : ' · system'}
            </p>

            {selectedChain ? (
              <div className="mt-4">
                <p className="label mb-1.5">Causal chain · {selectedChain.events.length} events</p>
                <ol className="space-y-1.5 border-l border-line pl-3">
                  {selectedChain.events.map((e, i) => {
                    const Icon = KIND_ICON[e.kind] ?? Radar;
                    return (
                      <li key={e.id} className={cn('flex items-start gap-1.5 text-2xs', e.id === selectedId ? 'text-ink' : 'text-ink-muted')}>
                        <Icon className="mt-0.5 h-3 w-3 shrink-0" style={{ color: dotColor(e) }} aria-hidden />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{e.message}</span>
                          <span className="text-ink-faint">{formatClock(e.ts)}</span>
                        </span>
                        <span className="shrink-0 text-ink-faint">#{i + 1}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ) : (
              <p className="mt-3 text-2xs text-ink-faint">No other event shares this record's ref - it stands alone in the log.</p>
            )}

            <p className="mt-3 text-2xs text-ink-faint">Source: audit log · immutable record</p>
            {eventLink(selectedEvent) && (
              <Button className="mt-3 w-full justify-center" variant="primary" onClick={() => onOpen?.(eventLink(selectedEvent) as string)}>
                Open record
              </Button>
            )}
          </>
        ) : (
          <p className="text-xs text-ink-faint">Select an event to see the chain of events about the same record.</p>
        )}
      </div>
    </div>
  );
}
