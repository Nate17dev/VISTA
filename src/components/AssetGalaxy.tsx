import { COMPACT_BELOW, useWidth } from '@/ui/useWidth';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { NO_FINDINGS_HEX, SEV_HEX, criticality, type AssetModel, type Role } from './AssetSkyline';

/* ────────────────────────────────────────────────────────────────────
 * The Asset Galaxy (design/references 05). One cluster per group, one
 * sphere per asset. Sphere size is the declared environment (VISTA's only
 * criticality signal), colour is the worst open finding, a dashed hollow
 * sphere was not scanned in the last 14 days. Dragging orbits each
 * cluster's spheres around its centre; positions carry no other meaning.
 * ──────────────────────────────────────────────────────────────────── */

export type GalaxyGroup = 'role' | 'subnet' | 'owner' | 'exposure';

type Anchor = { x: number; y: number; rx: number; ry: number; tint: string };

/** Anchor points measured from the reference, used in order of group size. */
const ANCHORS: Anchor[] = [
  { x: 208, y: 155, rx: 125, ry: 62, tint: 'rgb(var(--c-viz))' },
  { x: 633, y: 92, rx: 135, ry: 52, tint: 'rgb(var(--c-viz-2))' },
  { x: 823, y: 228, rx: 105, ry: 52, tint: 'rgb(var(--sev-medium))' },
  { x: 713, y: 380, rx: 92, ry: 45, tint: 'rgb(var(--c-ok))' },
  { x: 338, y: 368, rx: 100, ry: 48, tint: 'rgb(var(--sev-low))' },
  { x: 578, y: 290, rx: 92, ry: 45, tint: 'rgb(var(--sev-medium))' },
  { x: 470, y: 230, rx: 80, ry: 40, tint: 'rgb(var(--c-viz-2))' },
  { x: 120, y: 345, rx: 80, ry: 40, tint: 'rgb(var(--c-viz))' },
];

/** Narrow boxes (phones): a tall canvas, clusters in two columns of four, same order and tints. */
const ANCHORS_COMPACT: Anchor[] = ANCHORS.map((a, i) => ({
  x: i % 2 ? 380 : 140,
  y: 110 + Math.floor(i / 2) * 180,
  rx: 108,
  ry: 50,
  tint: a.tint,
}));

const geometry = (compact: boolean): { W: number; H: number; anchors: Anchor[] } =>
  compact ? { W: 520, H: 760, anchors: ANCHORS_COMPACT } : { W: 1040, H: 490, anchors: ANCHORS };

const ROLE_GROUP: Record<Role, string> = {
  web: 'Web tier',
  mail: 'Web tier',
  network: 'Network',
  file: 'File servers',
  database: 'Databases',
  endpoint: 'Endpoints',
  unknown: 'Unknown',
};

/** Where each role cluster sits in the reference. */
const ROLE_SLOT: Record<string, number> = { 'Web tier': 0, Network: 1, 'File servers': 2, Endpoints: 3, Databases: 4, Unknown: 5 };

export function groupOf(m: AssetModel, by: GalaxyGroup): string {
  if (by === 'subnet') return m.address ? `${m.address.split('.').slice(0, 3).join('.')}.0/24` : 'No address yet';
  if (by === 'owner') return m.asset.owner?.trim() || 'No owner recorded';
  if (by === 'exposure') return m.exposed ? 'Exposure signal' : m.findings.length ? 'No exposure signal' : 'No open findings';
  return ROLE_GROUP[m.role];
}

const colorOf = (m: AssetModel): string => (m.worst ? SEV_HEX[m.worst] : NO_FINDINGS_HEX);

// fixed star specks (deterministic, so they do not jump between renders)
const STARS = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number): number => {
    const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return { fx: r(1), fy: r(2), s: 0.4 + r(3) * 1.1, d: r(4) * 4 }; // fractions of the canvas
});

export function AssetGalaxy({
  models,
  by,
  selectedId,
  onSelect,
  tagged = 5,
}: {
  models: AssetModel[];
  by: GalaxyGroup;
  selectedId: string | null;
  onSelect: (id: string) => void;
  tagged?: number;
}): JSX.Element {
  const [box, width] = useWidth<HTMLDivElement>();
  const compact = width > 0 && width < COMPACT_BELOW;
  const { W, H, anchors: ANCHORS } = geometry(compact);
  const reduced = useReducedMotion();
  const [spin, setSpin] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const drag = useRef<{ x: number; spin: number } | null>(null);
  const paused = useRef(false);

  // a slow, continuous orbit; it pauses while dragging or hovering a planet
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number): void => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!paused.current && !drag.current) setSpin((s) => s + dt * 0.00012);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const clusters = useMemo(() => {
    const groups = new Map<string, AssetModel[]>();
    for (const m of models) groups.set(groupOf(m, by), [...(groups.get(groupOf(m, by)) ?? []), m]);
    return [...groups.entries()]
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
      .slice(0, ANCHORS.length)
      .map(([label, items], i) => ({ label, items: [...items].sort((a, b) => b.risk - a.risk), slot: ROLE_SLOT[label] ?? -1, i }))
      .map((c, _, all) => {
        const taken = new Set(all.map((x) => x.slot).filter((s) => s >= 0));
        const free = ANCHORS.map((_a, k) => k).filter((k) => !taken.has(k));
        const slot = c.slot >= 0 ? c.slot : free[all.filter((x) => x.slot < 0).indexOf(c)];
        return { label: c.label, items: c.items, anchor: ANCHORS[slot] };
      });
  }, [models, by, ANCHORS]);

  const tags = useMemo(() => new Set([...models].sort((a, b) => b.risk - a.risk).slice(0, tagged).filter((m) => m.risk > 0).map((m) => m.asset.id)), [models, tagged]);

  const placed = clusters.flatMap((c, ci) =>
    c.items.map((m, i) => {
      // planets sit on orbits of the cluster's tilted ellipse; depth comes from where they are on it
      const t = c.items.length === 1 ? 0 : 0.35 + 0.65 * Math.sqrt((i + 0.5) / c.items.length);
      const angle = i * 2.39996 + spin * (ci % 2 ? -1 : 1) * (1.4 - t * 0.6);
      const depth = Math.sin(angle); // -1 back … 1 front
      const scale = 0.82 + (depth + 1) * 0.14;
      const r = (5 + criticality(m.asset) * 9) * scale;
      return { m, c, x: c.anchor.x + Math.cos(angle) * t * (c.anchor.rx - 16), y: c.anchor.y + depth * t * (c.anchor.ry - 8), r, depth };
    }),
  );
  placed.sort((a, b) => a.depth - b.depth);

  return (
    <div ref={box} className="w-full">
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full cursor-grab touch-none select-none active:cursor-grabbing"
      role="img"
      aria-label={`${models.length} assets in ${clusters.length} groups`}
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, spin };
        (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => drag.current && setSpin(drag.current.spin + (e.clientX - drag.current.x) / 120)}
      onPointerUp={() => (drag.current = null)}
    >
      <defs>
        {clusters.map((c, i) => (
          <g key={c.label}>
            <radialGradient id={`gx-neb-${i}`}>
              <stop offset="0%" stopColor={c.anchor.tint} stopOpacity={0.2} />
              <stop offset="55%" stopColor={c.anchor.tint} stopOpacity={0.06} />
              <stop offset="100%" stopColor={c.anchor.tint} stopOpacity={0} />
            </radialGradient>
            <linearGradient id={`gx-ring-${i}`} x1="0" x2="1">
              <stop offset="0" stopColor={c.anchor.tint} stopOpacity={0} />
              <stop offset="0.5" stopColor={c.anchor.tint} stopOpacity={0.7} />
              <stop offset="1" stopColor={c.anchor.tint} stopOpacity={0} />
            </linearGradient>
          </g>
        ))}
        {['critical', 'high', 'medium', 'low', 'none'].map((k) => {
          const hex = k === 'none' ? NO_FINDINGS_HEX : SEV_HEX[k as 'critical'];
          return (
            <radialGradient key={k} id={`gx-sph-${k}`} cx="38%" cy="32%" r="70%">
              <stop offset="0%" stopColor={hex} stopOpacity={1} />
              <stop offset="70%" stopColor={hex} stopOpacity={0.75} />
              <stop offset="100%" stopColor={hex} stopOpacity={0.35} />
            </radialGradient>
          );
        })}
        <filter id="gx-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      {/* star specks */}
      {STARS.map((st, i) => (
        <circle key={i} cx={st.fx * W} cy={st.fy * H} r={st.s} fill="rgb(var(--c-ink))" opacity={0.18} className={reduced ? undefined : 'gx-twinkle'} style={{ animationDelay: `${st.d}s` }} />
      ))}

      {/* clusters: nebula, two orbit rings, a glowing core */}
      {clusters.map((c, i) => (
        <g key={c.label} pointerEvents="none">
          <ellipse cx={c.anchor.x} cy={c.anchor.y} rx={c.anchor.rx * 1.3} ry={c.anchor.ry * 2} fill={`url(#gx-neb-${i})`} />
          <ellipse cx={c.anchor.x} cy={c.anchor.y} rx={c.anchor.rx} ry={c.anchor.ry} fill="none" stroke="rgb(var(--c-line) / 0.14)" />
          <ellipse cx={c.anchor.x} cy={c.anchor.y} rx={c.anchor.rx} ry={c.anchor.ry} fill="none" stroke={`url(#gx-ring-${i})`} strokeWidth={1.6} strokeDasharray="60 400" className={reduced ? undefined : 'gx-orbit'} style={{ animationDelay: `${-i * 1.7}s` }} />
          <ellipse cx={c.anchor.x} cy={c.anchor.y} rx={c.anchor.rx * 0.55} ry={c.anchor.ry * 0.55} fill="none" stroke="rgb(var(--c-line) / 0.1)" strokeDasharray="2 5" />
          <circle cx={c.anchor.x} cy={c.anchor.y} r={9} fill={c.anchor.tint} opacity={0.35} filter="url(#gx-glow)" />
          <circle cx={c.anchor.x} cy={c.anchor.y} r={2.6} fill={c.anchor.tint} />
        </g>
      ))}

      {/* constellation lines from each core to its planets */}
      {placed.map(({ m, c, x, y, depth }) => (
        <line key={`l-${m.asset.id}`} x1={c.anchor.x} y1={c.anchor.y} x2={x} y2={y} stroke={c.anchor.tint} strokeOpacity={0.08 + (depth + 1) * 0.06} strokeWidth={0.8} pointerEvents="none" />
      ))}

      {placed.map(({ m, x, y, r, depth }) => {
        const active = m.asset.id === selectedId || m.asset.id === hover;
        const key = m.worst && ['critical', 'high', 'medium', 'low'].includes(m.worst) ? m.worst : 'none';
        const color = colorOf(m);
        const fade = 0.55 + (depth + 1) * 0.225;
        return (
          <g
            key={m.asset.id}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            opacity={fade}
            aria-label={`${m.asset.name || m.asset.host}${m.worst ? `, worst finding ${m.worst}` : ', no open findings'}${m.stale ? ', not scanned in 14 days' : ''}`}
            onClick={() => onSelect(m.asset.id)}
            onPointerEnter={() => ((paused.current = true), setHover(m.asset.id))}
            onPointerLeave={() => ((paused.current = false), setHover(null))}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(m.asset.id))}
          >
            <title>{`${m.asset.name || m.asset.host} · risk ${m.risk}`}</title>
            {m.stale ? (
              <circle cx={x} cy={y} r={r} fill="rgb(var(--c-line) / 0.05)" stroke="rgb(var(--c-line) / 0.45)" strokeDasharray="2 2" />
            ) : (
              <>
                <circle cx={x} cy={y} r={r * (active ? 2.2 : 1.7)} fill={color} opacity={active ? 0.5 : 0.22} filter="url(#gx-glow)" />
                <circle cx={x} cy={y} r={active ? r * 1.15 : r} fill={`url(#gx-sph-${key})`} />
                {/* a crisp rim light and a small specular point */}
                <circle cx={x} cy={y} r={active ? r * 1.15 : r} fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth={0.8} />
                <circle cx={x - r * 0.35} cy={y - r * 0.38} r={Math.max(1, r * 0.18)} fill="white" opacity={0.6} />
              </>
            )}
            {(m.worst === 'critical' || m.worst === 'high') && !reduced && !m.stale && (
              <circle cx={x} cy={y} r={r + 3} fill="none" stroke={color} strokeWidth={1.2}>
                <animate attributeName="r" values={`${r + 2};${r + 12}`} dur={m.worst === 'critical' ? '1.6s' : '2.4s'} repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0" dur={m.worst === 'critical' ? '1.6s' : '2.4s'} repeatCount="indefinite" />
              </circle>
            )}
            {active && <circle cx={x} cy={y} r={r * 1.15 + 4} fill="none" stroke={color} strokeWidth={1.4} strokeDasharray="3 3" />}
          </g>
        );
      })}

      {/* cluster labels as pills, drawn above the planets */}
      {clusters.map((c) => {
        const label = c.label;
        const sub = `${c.items.length} ${c.items.length === 1 ? 'asset' : 'assets'}`;
        const w = label.length * 6.6 + sub.length * 5.4 + 40;
        const y = c.anchor.y + c.anchor.ry + 12;
        return (
          <g key={`p-${label}`} pointerEvents="none">
            <rect x={c.anchor.x - w / 2} y={y} width={w} height={22} rx={11} fill="rgb(var(--c-panel))" fillOpacity={0.9} stroke={c.anchor.tint} strokeOpacity={0.35} />
            <circle cx={c.anchor.x - w / 2 + 12} cy={y + 11} r={3} fill={c.anchor.tint} />
            <text x={c.anchor.x - w / 2 + 21} y={y + 15} className="fill-ink" fontSize={11} fontWeight={600}>
              {label}
              <tspan className="fill-ink-faint" fontWeight={400} dx={6}>
                {sub}
              </tspan>
            </text>
          </g>
        );
      })}

      {placed
        .filter((p) => tags.has(p.m.asset.id) || p.m.asset.id === selectedId || p.m.asset.id === hover)
        .map(({ m, x, y, r }) => {
          const label = m.asset.name || m.asset.host;
          const w = label.length * 6.4 + 26;
          const lx = x + r + 8;
          return (
            <g key={`tag-${m.asset.id}`} pointerEvents="none">
              <line x1={x + r * 0.7} y1={y - r * 0.7} x2={lx} y2={y - r - 2} stroke={colorOf(m)} strokeOpacity={0.6} strokeWidth={0.8} />
              <rect x={lx} y={y - r - 12} width={w} height={20} rx={10} fill="rgb(var(--c-panel))" fillOpacity={0.95} stroke={colorOf(m)} strokeOpacity={0.55} />
              <circle cx={lx + 10} cy={y - r - 2} r={2.6} fill={colorOf(m)} />
              <text x={lx + 18} y={y - r + 2} className="fill-ink" fontSize={10.5} fontWeight={600}>
                {label}
              </text>
            </g>
          );
        })}
    </svg>
    </div>
  );
}
