import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { cn, plural } from '@/lib/format';
import type { ActivityEvent } from '@/lib/types';

/* ── shared model: lanes, chains, status ───────────────────────── */

export type Lane = 'scan' | 'findings' | 'ai' | 'remediation' | 'reports' | 'other';

export const LANE_LABEL: Record<Lane, string> = {
  scan: 'Scan',
  findings: 'Findings',
  ai: 'AI',
  remediation: 'Remediation',
  reports: 'Reports',
  other: 'System',
};

export const LANE_COLOR: Record<Lane, string> = {
  scan: 'rgb(var(--c-viz))',
  findings: 'rgb(var(--sev-critical))',
  ai: 'rgb(var(--c-viz-2))',
  remediation: 'rgb(var(--c-ok))',
  reports: 'rgb(var(--sev-low))',
  other: 'rgb(var(--c-ink-faint))',
};

const LANE_ORDER: Lane[] = ['scan', 'findings', 'ai', 'remediation', 'reports', 'other'];

/** Which swimlane an event belongs to - from its own kind and record type only. */
export function laneOf(e: ActivityEvent): Lane {
  if (e.kind === 'ai') return 'ai';
  if (e.kind === 'remediation') return 'remediation';
  if (e.kind === 'report') return 'reports';
  if (e.kind === 'verification' || e.ref_type === 'finding') return 'findings';
  if (e.kind === 'scan' || e.kind === 'recon') return 'scan';
  return 'other';
}

/** The colour of an event's node: failures and warnings override its lane. */
export function eventColor(e: ActivityEvent): string {
  if (e.level === 'error') return 'rgb(var(--sev-critical))';
  if (e.level === 'warning') return 'rgb(var(--c-warn))';
  return LANE_COLOR[laneOf(e)];
}

const OK_ACTIONS = /(completed|fixed|approved|verified|authorized|registered|succeeded|applied|generated)$/;

export type EventStatus = 'logged' | 'ok' | 'failed';

export function statusOf(e: ActivityEvent): EventStatus {
  if (e.level === 'error') return 'failed';
  return OK_ACTIONS.test(e.action) ? 'ok' : 'logged';
}

export interface Chain {
  key: string;
  /** A, B, C… in order of each chain's first event. */
  name: string;
  refType: string;
  refId: string;
  events: ActivityEvent[]; // chronological
}

/**
 * Events that share a ref_type + ref_id (the same scan, finding or
 * remediation) are one real chain - VISTA already enforces their order. No
 * edge is ever drawn between events that aren't provably about the same record.
 */
export function buildChains(events: ActivityEvent[]): { chains: Chain[]; byEvent: Map<string, Chain> } {
  const groups = new Map<string, ActivityEvent[]>();
  for (const e of events) {
    if (!e.ts || !e.ref_type || !e.ref_id) continue;
    const key = `${e.ref_type}:${e.ref_id}`;
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(e);
  }
  const list = [...groups.entries()]
    .filter(([, l]) => l.length > 1)
    .map(([key, l]) => ({ key, l: [...l].sort((a, b) => t(a) - t(b)) }))
    .sort((a, b) => t(a.l[0]) - t(b.l[0]));
  const chains: Chain[] = list.map(({ key, l }, i) => ({
    key,
    name: chainName(i),
    refType: l[0].ref_type as string,
    refId: l[0].ref_id as string,
    events: l,
  }));
  const byEvent = new Map<string, Chain>();
  for (const c of chains) for (const e of c.events) byEvent.set(e.id, c);
  return { chains, byEvent };
}

const chainName = (i: number): string => (i < 26 ? String.fromCharCode(65 + i) : `${String.fromCharCode(65 + Math.floor(i / 26) - 1)}${String.fromCharCode(65 + (i % 26))}`);
const t = (e: ActivityEvent): number => new Date(e.ts as string).getTime();

export const clockHM = (iso: string | null | undefined): string => {
  if (!iso) return '--:--';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '--:--' : d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });
};

/** A short label for an event's node on the arc line. */
function shortLabel(e: ActivityEvent): string {
  if (e.level === 'error') return e.action.toUpperCase();
  const text = e.message.replace(/^(Scan|Sweep) of /, '').replace(/\s*\(.*\)$/, '');
  return text.length > 26 ? `${text.slice(0, 25)}…` : text;
}

/* ── the hero graph ─────────────────────────────────────────────── */

const MAX_WINDOW = 80;
const GUTTER = 84; // lane labels
const PAD_R = 24;
const AXIS_Y = 190; // the arc line
const LANE_TOP = 216;
const LANE_H = 24;

export function CausalityGraph({
  events,
  chains,
  byEvent,
  selectedId,
  onSelect,
  footnote,
}: {
  events: ActivityEvent[];
  chains: Chain[];
  byEvent: Map<string, Chain>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  footnote?: string;
}): JSX.Element {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(900);

  // The viewBox matches real pixels, so arcs, nodes and text never stretch.
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(480, entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const windowed = useMemo(
    () => events.filter((e) => e.ts).slice(0, MAX_WINDOW).sort((a, b) => t(a) - t(b)),
    [events],
  );
  const lanes = useMemo(() => LANE_ORDER.filter((l) => l !== 'other' || windowed.some((e) => laneOf(e) === 'other')), [windowed]);

  if (!windowed.length) {
    return <p className="p-6 text-xs text-ink-faint">No timestamped events yet - the causality graph appears once activity is recorded.</p>;
  }

  const minT = t(windowed[0]);
  const lastT = t(windowed[windowed.length - 1]);
  const now = Date.now();
  // Show "now" only when it is close to the latest event; otherwise it would squash the timeline.
  const showNow = now >= lastT && now - lastT <= Math.max(60_000, (lastT - minT) * 0.25);
  const maxT = showNow ? now : lastT;
  const span = Math.max(60_000, maxT - minT);
  const x = (ms: number): number => GUTTER + ((ms - minT) / span) * (width - GUTTER - PAD_R);

  const height = LANE_TOP + lanes.length * LANE_H + 34;
  const selectedChain = selectedId ? byEvent.get(selectedId) ?? null : null;
  const inSelected = (e: ActivityEvent): boolean => Boolean(selectedChain?.events.some((c) => c.id === e.id));
  const visibleIds = new Set(windowed.map((e) => e.id));

  // Labels: the selected chain, failures, and each chain's first event - spaced so they never collide.
  const labelled: ActivityEvent[] = [];
  const candidates = [
    ...(selectedChain?.events ?? []),
    ...windowed.filter((e) => e.level === 'error'),
    ...chains.map((c) => c.events[0]),
  ].filter((e) => visibleIds.has(e.id));
  for (const e of candidates) {
    if (labelled.includes(e)) continue;
    if (labelled.some((l) => Math.abs(x(t(l)) - x(t(e))) < 110)) continue;
    labelled.push(e);
    if (labelled.length >= 9) break;
  }

  const ticks = Array.from({ length: 10 }, (_, i) => minT + (span * i) / 9);
  const selX = selectedChain ? selectedChain.events.filter((e) => visibleIds.has(e.id)).map((e) => x(t(e))) : [];

  return (
    <div ref={wrap} className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="block" role="img" aria-label="Events over time, arcs connecting events about the same record">
        <defs>
          <linearGradient id="arc-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgb(var(--c-viz))" />
            <stop offset="100%" stopColor="rgb(var(--c-viz-2))" />
          </linearGradient>
          <filter id="arc-glow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* vertical grid */}
        {ticks.map((ms, i) => (
          <line key={i} x1={x(ms)} x2={x(ms)} y1={36} y2={height - 26} stroke="rgb(var(--c-line) / 0.12)" strokeDasharray="3 5" />
        ))}

        {/* arcs */}
        {chains.map((c) => {
          const active = selectedChain?.key === c.key;
          return c.events.slice(1).map((e, i) => {
            const prev = c.events[i];
            if (!visibleIds.has(e.id) || !visibleIds.has(prev.id)) return null;
            const x1 = x(t(prev));
            const x2 = x(t(e));
            if (x2 - x1 < 2) return null;
            const rx = (x2 - x1) / 2;
            const ry = Math.min(rx, AXIS_Y - 48);
            return (
              <path
                key={`${c.key}-${e.id}`}
                d={`M ${x1} ${AXIS_Y} A ${rx} ${ry} 0 0 1 ${x2} ${AXIS_Y}`}
                pathLength={1}
                className="svg-draw"
                style={{ animationDelay: `${Math.min(0.8, i * 0.05)}s` }}
                fill="none"
                stroke="url(#arc-grad)"
                strokeLinecap="round"
                strokeOpacity={active ? 1 : selectedChain ? 0.18 : 0.7}
                strokeWidth={active ? 2.4 : 1.4}
                filter={active ? 'url(#arc-glow)' : undefined}
              />
            );
          });
        })}

        {/* the event line */}
        <line x1={GUTTER - 6} x2={width - PAD_R + 6} y1={AXIS_Y} y2={AXIS_Y} stroke="rgb(var(--c-line) / 0.25)" />

        {/* labels */}
        {labelled.map((e) => (
          <text key={`l-${e.id}`} x={x(t(e))} y={AXIS_Y - 16} textAnchor="middle" fontSize={11} fill={e.level === 'error' ? 'rgb(var(--sev-critical))' : inSelected(e) ? 'rgb(var(--c-viz))' : 'rgb(var(--c-ink-muted))'}>
            {shortLabel(e)}
          </text>
        ))}

        {/* nodes */}
        {windowed.map((e) => {
          const cx = x(t(e));
          const sel = e.id === selectedId;
          const color = eventColor(e);
          const dim = selectedChain && !inSelected(e);
          return (
            <g key={e.id} className="svg-pop cursor-pointer" opacity={dim ? 0.35 : 1} onClick={() => onSelect(sel ? null : e.id)}>
              <title>
                {clockHM(e.ts)} · {e.message}
              </title>
              {sel && <circle cx={cx} cy={AXIS_Y} r={13} fill="none" stroke={color} strokeDasharray="3 3" strokeOpacity={0.8} />}
              <circle cx={cx} cy={AXIS_Y} r={12} fill={color} fillOpacity={0.1} />
              <circle cx={cx} cy={AXIS_Y} r={8} fill="rgb(var(--c-panel))" stroke={color} strokeWidth={2} />
              <circle cx={cx} cy={AXIS_Y} r={3.5} fill={color} />
            </g>
          );
        })}

        {/* now */}
        {showNow && (
          <g>
            <line x1={x(now)} x2={x(now)} y1={30} y2={height - 26} stroke="rgb(var(--c-viz))" strokeOpacity={0.6} strokeDasharray="3 4" />
            <circle cx={x(now) - 22} cy={24} r={3} fill="rgb(var(--c-viz))" />
            <text x={x(now) - 15} y={28} fontSize={10.5} fill="rgb(var(--c-viz))" fontWeight={600}>
              NOW
            </text>
            <circle cx={x(now)} cy={AXIS_Y} r={10} fill="none" stroke="rgb(var(--c-viz))" strokeOpacity={0.5} />
            <circle cx={x(now)} cy={AXIS_Y} r={10} fill="none" stroke="rgb(var(--c-viz))" className="now-pulse" />
            <circle cx={x(now)} cy={AXIS_Y} r={5} fill="none" stroke="rgb(var(--c-viz))" />
          </g>
        )}

        {/* swimlanes */}
        {lanes.map((lane, i) => {
          const y = LANE_TOP + i * LANE_H;
          return (
            <g key={lane}>
              <text x={6} y={y + 15} fontSize={11} fill="rgb(var(--c-ink-faint))">
                {LANE_LABEL[lane]}
              </text>
              <rect x={GUTTER - 6} y={y + 3} width={width - GUTTER - PAD_R + 12} height={LANE_H - 6} rx={(LANE_H - 6) / 2} fill={i % 2 ? 'rgb(var(--c-ink) / 0.025)' : 'rgb(var(--c-ink) / 0.045)'} />
              {windowed
                .filter((e) => laneOf(e) === lane)
                .map((e) => (
                  <rect
                    key={e.id}
                    x={x(t(e)) - 12}
                    y={y + 6}
                    width={24}
                    height={LANE_H - 12}
                    rx={(LANE_H - 12) / 2}
                    fill={eventColor(e)}
                    fillOpacity={selectedChain && !inSelected(e) ? 0.2 : 0.8}
                    className="svg-grow cursor-pointer transition-opacity hover:opacity-100"
                    onClick={() => onSelect(e.id === selectedId ? null : e.id)}
                  />
                ))}
            </g>
          );
        })}

        {/* selection window over the selected chain */}
        {selX.length > 0 && (
          <g pointerEvents="none">
            <rect
              x={Math.min(...selX) - 18}
              y={LANE_TOP - 2}
              width={Math.max(...selX) - Math.min(...selX) + 36}
              height={lanes.length * LANE_H + 4}
              rx={10}
              fill="rgb(var(--c-viz) / 0.06)"
              stroke="rgb(var(--c-viz))"
              strokeOpacity={0.8}
            />
            {[Math.min(...selX) - 18, Math.max(...selX) + 18].map((hx) => (
              <rect key={hx} x={hx - 2.5} y={LANE_TOP + (lanes.length * LANE_H) / 2 - 16} width={5} height={32} rx={2.5} fill="rgb(var(--c-viz))" />
            ))}
          </g>
        )}

        {/* x axis */}
        {ticks.map((ms, i) => (
          <text key={`t-${i}`} x={x(ms)} y={height - 8} textAnchor="middle" fontSize={10.5} fill="rgb(var(--c-ink-faint))" className="font-mono">
            {clockHM(new Date(ms).toISOString())}
          </text>
        ))}
      </svg>
      {footnote && <p className="pointer-events-none absolute bottom-7 right-6 font-mono text-[10.5px] text-ink-faint/80">{footnote}</p>}
      {windowed.length === MAX_WINDOW && events.length > MAX_WINDOW && (
        <p className="px-5 pb-2 text-2xs text-ink-faint">Showing the most recent {plural(MAX_WINDOW, 'event')} of {events.length}.</p>
      )}
    </div>
  );
}

export const STATUS_CLASS: Record<EventStatus, string> = {
  logged: 'border-line-strong bg-raised text-ink-muted',
  ok: 'border-ok/30 bg-ok/10 text-ok',
  failed: 'border-bad/40 bg-bad/10 text-bad',
};

export function StatusPill({ status }: { status: EventStatus }): JSX.Element {
  return <span className={cn('inline-flex rounded-md border px-2 py-0.5 text-[11px]', STATUS_CLASS[status])}>{status}</span>;
}
