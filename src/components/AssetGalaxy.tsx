import { useMemo, useRef, useState } from 'react';
import { NO_FINDINGS_HEX, SEV_HEX, criticality, type AssetModel, type Role } from './AssetSkyline';

/* ────────────────────────────────────────────────────────────────────
 * The Asset Galaxy (design/references 05). One cluster per group, one
 * sphere per asset. Sphere size is the declared environment (VISTA's only
 * criticality signal), colour is the worst open finding, a dashed hollow
 * sphere was not scanned in the last 14 days. Dragging orbits each
 * cluster's spheres around its centre; positions carry no other meaning.
 * ──────────────────────────────────────────────────────────────────── */

export type GalaxyGroup = 'role' | 'subnet' | 'exposure';

const W = 1040;
const H = 490;

/** Anchor points measured from the reference, used in order of group size. */
const ANCHORS: { x: number; y: number; rx: number; ry: number; tint: string }[] = [
  { x: 208, y: 155, rx: 125, ry: 62, tint: 'rgb(var(--c-accent))' },
  { x: 633, y: 92, rx: 135, ry: 52, tint: 'rgb(var(--c-ai))' },
  { x: 823, y: 228, rx: 105, ry: 52, tint: 'rgb(var(--sev-medium))' },
  { x: 713, y: 380, rx: 92, ry: 45, tint: 'rgb(var(--c-ok))' },
  { x: 338, y: 368, rx: 100, ry: 48, tint: 'rgb(var(--sev-low))' },
  { x: 578, y: 290, rx: 92, ry: 45, tint: 'rgb(var(--sev-medium))' },
  { x: 470, y: 230, rx: 80, ry: 40, tint: 'rgb(var(--c-ai))' },
  { x: 120, y: 345, rx: 80, ry: 40, tint: 'rgb(var(--c-accent))' },
];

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
  if (by === 'exposure') return m.exposed ? 'Exposure signal' : m.findings.length ? 'No exposure signal' : 'No open findings';
  return ROLE_GROUP[m.role];
}

const colorOf = (m: AssetModel): string => (m.worst ? SEV_HEX[m.worst] : NO_FINDINGS_HEX);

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
  const [spin, setSpin] = useState(0);
  const drag = useRef<{ x: number; spin: number } | null>(null);

  const clusters = useMemo(() => {
    const groups = new Map<string, AssetModel[]>();
    for (const m of models) groups.set(groupOf(m, by), [...(groups.get(groupOf(m, by)) ?? []), m]);
    return [...groups.entries()]
      .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
      .slice(0, ANCHORS.length)
      .map(([label, items], i) => ({ label, items: [...items].sort((a, b) => b.risk - a.risk), slot: ROLE_SLOT[label] ?? -1, i }))
      .map((c, _, all) => {
        // Role groups keep the reference's places; anything else takes the next free anchor.
        const taken = new Set(all.map((x) => x.slot).filter((s) => s >= 0));
        const free = ANCHORS.map((_a, k) => k).filter((k) => !taken.has(k));
        const slot = c.slot >= 0 ? c.slot : free[all.filter((x) => x.slot < 0).indexOf(c)];
        return { label: c.label, items: c.items, anchor: ANCHORS[slot] };
      });
  }, [models, by]);

  const tags = useMemo(() => new Set([...models].sort((a, b) => b.risk - a.risk).slice(0, tagged).filter((m) => m.risk > 0).map((m) => m.asset.id)), [models, tagged]);

  const placed = clusters.flatMap((c) =>
    c.items.map((m, i) => {
      // Golden-angle spiral inside the cluster ellipse; the drag adds a shared rotation.
      const t = c.items.length === 1 ? 0 : Math.sqrt((i + 0.5) / c.items.length);
      const angle = i * 2.39996 + spin;
      const r = 5 + criticality(m.asset) * 11;
      return { m, x: c.anchor.x + Math.cos(angle) * t * (c.anchor.rx - 18), y: c.anchor.y + Math.sin(angle) * t * (c.anchor.ry - 10), r };
    }),
  );
  // Draw back to front so nearer (lower) spheres overlap the ones behind them.
  placed.sort((a, b) => a.y - b.y);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full touch-none select-none"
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
          <radialGradient key={c.label} id={`gx-neb-${i}`}>
            <stop offset="0%" stopColor={c.anchor.tint} stopOpacity={0.16} />
            <stop offset="60%" stopColor={c.anchor.tint} stopOpacity={0.05} />
            <stop offset="100%" stopColor={c.anchor.tint} stopOpacity={0} />
          </radialGradient>
        ))}
        {['critical', 'high', 'medium', 'low', 'none'].map((k) => {
          const hex = k === 'none' ? NO_FINDINGS_HEX : SEV_HEX[k as 'critical'];
          return (
            <radialGradient key={k} id={`gx-sph-${k}`} cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity={0.85} />
              <stop offset="18%" stopColor={hex} stopOpacity={1} />
              <stop offset="75%" stopColor={hex} stopOpacity={0.85} />
              <stop offset="100%" stopColor="rgb(var(--c-canvas))" stopOpacity={0.9} />
            </radialGradient>
          );
        })}
        <filter id="gx-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {clusters.map((c, i) => (
        <g key={c.label} pointerEvents="none">
          <ellipse cx={c.anchor.x} cy={c.anchor.y} rx={c.anchor.rx * 1.25} ry={c.anchor.ry * 1.9} fill={`url(#gx-neb-${i})`} />
          <ellipse cx={c.anchor.x} cy={c.anchor.y} rx={c.anchor.rx} ry={c.anchor.ry} fill="none" stroke="rgb(var(--c-line) / 0.3)" strokeDasharray="2 4" />
          <text x={c.anchor.x} y={c.anchor.y + c.anchor.ry + 16} textAnchor="middle" fill={c.anchor.tint} fontSize={10} fontWeight={600} letterSpacing="0.08em">
            {c.label.toUpperCase()}
          </text>
          <text x={c.anchor.x} y={c.anchor.y + c.anchor.ry + 28} textAnchor="middle" className="fill-ink-faint" fontSize={8.5}>
            {c.items.length} {c.items.length === 1 ? 'asset' : 'assets'}
          </text>
        </g>
      ))}

      {placed.map(({ m, x, y, r }) => {
        const active = m.asset.id === selectedId;
        const key = m.worst && ['critical', 'high', 'medium', 'low'].includes(m.worst) ? m.worst : 'none';
        return (
          <g
            key={m.asset.id}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            aria-label={`${m.asset.name || m.asset.host}${m.worst ? `, worst finding ${m.worst}` : ', no open findings'}${m.stale ? ', not scanned in 14 days' : ''}`}
            onClick={() => onSelect(m.asset.id)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(m.asset.id))}
          >
            <title>{`${m.asset.name || m.asset.host} · risk ${m.risk}`}</title>
            {m.stale ? (
              <circle cx={x} cy={y} r={r} fill="rgb(var(--c-line) / 0.06)" stroke="rgb(var(--c-line) / 0.5)" strokeDasharray="2 2" />
            ) : (
              <>
                <circle cx={x} cy={y} r={r * 1.6} fill={colorOf(m)} opacity={active ? 0.55 : 0.28} filter="url(#gx-glow)" />
                <circle cx={x} cy={y} r={r} fill={`url(#gx-sph-${key})`} />
              </>
            )}
            <circle cx={x} cy={y} r={r + 2.5} fill="none" stroke={colorOf(m)} strokeOpacity={active ? 0.95 : 0.45} strokeWidth={active ? 1.6 : 1} />
          </g>
        );
      })}

      {placed
        .filter((p) => tags.has(p.m.asset.id) || p.m.asset.id === selectedId)
        .map(({ m, x, y, r }) => {
          const label = m.asset.name || m.asset.host;
          const w = label.length * 6.2 + 16;
          const lx = x - r - w - 4;
          return (
            <g key={`tag-${m.asset.id}`} pointerEvents="none">
              <rect x={lx} y={y - r - 9} width={w} height={17} rx={3} fill="rgb(var(--c-panel))" fillOpacity={0.9} stroke={colorOf(m)} strokeOpacity={0.7} />
              <text x={lx + w / 2} y={y - r + 3} textAnchor="middle" className="fill-ink font-mono" fontSize={9.5} fontWeight={600}>
                {label}
              </text>
            </g>
          );
        })}
    </svg>
  );
}
