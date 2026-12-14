import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { SEVERITY_HEX } from '@/lib/format';
import { type Surface, type SurfaceNode } from '@/lib/surface';
import { COMPACT_BELOW, useWidth } from '@/ui/useWidth';

/* ────────────────────────────────────────────────────────────────────
 * The attack surface as a stack of floating planes, one per layer:
 * Internet on top, then domains, hosts, ports and, at the bottom,
 * technologies and vulnerabilities. A node keeps the row it has in the
 * flat map, so a chain drops almost straight down through the planes.
 * Vulnerabilities float above their plane as orbs. Exposure paths glow
 * and carry packets; hovering traces a chain, a click selects.
 * Same data as the flat map; only the drawing differs.
 * ──────────────────────────────────────────────────────────────────── */

/**
 * Plane geometry. Wide: layer names sit in a column left of the planes.
 * Compact (narrow containers, phones): a narrower drawing, so everything
 * renders about twice as large, with each layer's name above its plane.
 *   X0 front-left corner · PW plane width · PD plane depth (screen height)
 *   SKEW how far the back edge sits right · GAP spacing between planes
 */
function geometry(compact: boolean) {
  const g = compact ? { W: 600, X0: 14, PW: 400, PD: 92, SKEW: 150, GAP: 132, TOP: 60 } : { W: 1000, X0: 200, PW: 540, PD: 104, SKEW: 210, GAP: 122, TOP: 46 };
  return { ...g, H: g.TOP + 4 * g.GAP + g.PD + 46 };
}

const LAYER_TONE = ['var(--c-viz)', 'var(--c-ai)', 'var(--sev-low)', 'var(--c-ok)', 'var(--sev-critical)'];
const LAYER_SHORT = ['INTERNET', 'DOMAIN', 'HOST', 'PORT · SERVICE', 'TECH · VULN'];
const LAYER_NOTE = ['entry point', 'host names, grouped', 'assets VISTA scanned', 'open ports with findings', 'scanner detections'];
// the last gap is crowded with finding labels, so it carries no pill
const LINK_NOTE = ['resolves to', 'hosts', 'listens on'];

const sevColor = (n: SurfaceNode): string => (n.severity ? SEVERITY_HEX[n.severity] : 'rgb(var(--sev-critical))');
const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));
const ease = (x: number): number => 1 - Math.pow(1 - clamp01(x), 3);
const hash = (s: string): number => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return ((h >>> 0) % 1000) / 1000;
};

export function SurfaceStack({
  surface,
  visible,
  related,
  selected,
  onSelect,
  onHover,
}: {
  surface: Surface;
  visible: (n: SurfaceNode) => boolean;
  related: Set<string> | null;
  selected: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}): JSX.Element {
  const [box, width] = useWidth<HTMLDivElement>();
  const compact = width > 0 && width < COMPACT_BELOW;
  const { W, X0, PW, PD, SKEW, GAP, TOP, H } = geometry(compact);
  const reduced = useReducedMotion();
  const [t, setT] = useState(reduced ? 10 : 0);
  const mouse = useRef({ x: 0, y: 0 });
  const tilt = useRef({ x: 0, y: 0 });

  // a ~30 fps clock for the float, packets and entrance; still under reduced motion
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = 0;
    const start = performance.now();
    const tick = (now: number): void => {
      if (now - last > 32) {
        last = now;
        tilt.current.x += (mouse.current.x - tilt.current.x) * 0.12;
        tilt.current.y += (mouse.current.y - tilt.current.y) * 0.12;
        setT((now - start) / 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  // plane coordinates: u along the plane (the node's row in the flat map), v into depth
  const layout = useMemo(() => {
    const shown = surface.nodes.filter(visible);
    const maxY = Math.max(1, ...shown.map((n) => n.y));
    const pos = new Map<string, { u: number; v: number }>();
    for (const n of shown) {
      if (n.kind === 'internet') pos.set(n.id, { u: 0.5, v: 0.5 });
      else pos.set(n.id, { u: 0.04 + (n.y / maxY) * 0.92, v: 0.5 + 0.32 * Math.sin(n.y * 0.131 + n.layer * 1.7) });
    }
    return { shown, pos };
  }, [surface, visible]);

  // the nodes worth a label when nothing is focused
  const labelled = useMemo(() => {
    const set = new Set<string>();
    const vulns = layout.shown
      .filter((n) => n.kind === 'vuln' && n.onPath)
      .sort((a, b) => (SEVERITY_ORDER[a.severity ?? 'info'] ?? 9) - (SEVERITY_ORDER[b.severity ?? 'info'] ?? 9))
      .slice(0, 4);
    for (const n of vulns) set.add(n.id);
    for (const n of layout.shown) if (n.kind === 'internet') set.add(n.id);
    const domains = layout.shown.filter((n) => n.kind === 'domain');
    if (domains.length <= 5) for (const n of domains) set.add(n.id);
    return set;
  }, [layout]);

  const skew = SKEW + tilt.current.x * 40;
  const layerY = (l: number): number => {
    const appear = ease((t - l * 0.14) / 0.7);
    // The float settles within 4 s, so nodes hold still to be read and clicked (moving content
    // should not run on indefinitely); packets and glows keep animating.
    const settle = Math.max(0, 1 - t / 4);
    const bob = reduced ? 0 : Math.sin(t * 0.9 + l * 1.1) * 3.5 * settle * settle;
    return TOP + l * GAP + bob + (1 - appear) * 60 + tilt.current.y * l * 4;
  };
  const layerAlpha = (l: number): number => ease((t - l * 0.14) / 0.7);
  const project = (l: number, u: number, v: number): { x: number; y: number } => ({
    x: X0 + u * PW + v * skew + tilt.current.x * l * 6,
    y: layerY(l) + (1 - v) * PD,
  });
  const at = (n: SurfaceNode): { x: number; y: number } => {
    const p = layout.pos.get(n.id)!;
    return project(n.layer, p.u, p.v);
  };

  const byId = useMemo(() => new Map(surface.nodes.map((n) => [n.id, n])), [surface]);
  const edges = surface.edges.filter((e) => layout.pos.has(e.from) && layout.pos.has(e.to));
  const focusOn = (id: string): boolean => !related || related.has(id);
  const lift = (n: SurfaceNode): number => (n.kind === 'vuln' || n.kind === 'more' ? 22 : n.kind === 'internet' ? 34 : 0);

  // one pill per gap, on the first exposure-path link that crosses it
  const linkNotes = new Map<number, { x: number; y: number }>();
  for (const e of edges) {
    if (!e.onPath) continue;
    const a = byId.get(e.from)!;
    const b = byId.get(e.to)!;
    if (linkNotes.has(a.layer) || a.layer >= LINK_NOTE.length) continue;
    const pa = at(a);
    const pb = at(b);
    linkNotes.set(a.layer, { x: (pa.x + pb.x) / 2, y: (pa.y - lift(a) + pb.y - lift(b)) / 2 });
  }

  return (
    <div ref={box}>
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full select-none"
      role="group"
      aria-label="Attack surface as stacked layers"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mouse.current = { x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 };
      }}
      onPointerLeave={() => (mouse.current = { x: 0, y: 0 })}
    >
      <defs>
        {LAYER_TONE.map((tone, l) => (
          <g key={l}>
            <linearGradient id={`ss-plane-${l}`} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor={`rgb(${tone})`} stopOpacity={0.16} />
              <stop offset="1" stopColor={`rgb(${tone})`} stopOpacity={0.03} />
            </linearGradient>
            <linearGradient id={`ss-edge-${l}`} x1="0" x2="1">
              <stop offset="0" stopColor={`rgb(${tone})`} stopOpacity={0.9} />
              <stop offset="1" stopColor={`rgb(${tone})`} stopOpacity={0.2} />
            </linearGradient>
          </g>
        ))}
        <radialGradient id="ss-orb" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="white" stopOpacity={0.85} />
          <stop offset="0.35" stopColor="white" stopOpacity={0} />
        </radialGradient>
        <filter id="ss-blur" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="ss-glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* planes, bottom first so upper planes float over lower ones */}
      {[4, 3, 2, 1, 0].map((l) => {
        const c = [project(l, 0, 0), project(l, 1, 0), project(l, 1, 1), project(l, 0, 1)];
        const pts = c.map((p) => `${p.x},${p.y}`).join(' ');
        const tone = LAYER_TONE[l]!;
        const a = layerAlpha(l);
        const lit = related ? layout.shown.some((n) => n.layer === l && related.has(n.id)) : true;
        return (
          <g key={`plane-${l}`} opacity={a * (lit ? 1 : 0.55)}>
            {/* a soft shadow below, for the floating feel */}
            <polygon points={c.map((p) => `${p.x + 10},${p.y + 26}`).join(' ')} fill="rgb(var(--shadow))" opacity={0.18} filter="url(#ss-blur)" />
            <polygon points={pts} fill={`url(#ss-plane-${l})`} stroke={`rgb(${tone})`} strokeOpacity={0.45} strokeWidth={1} />
            {/* grid on the plane */}
            {Array.from({ length: 9 }, (_, k) => {
              const u = (k + 1) / 10;
              const p0 = project(l, u, 0);
              const p1 = project(l, u, 1);
              return <line key={`u${k}`} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={`rgb(${tone})`} strokeOpacity={0.08} />;
            })}
            {[0.25, 0.5, 0.75].map((v) => {
              const p0 = project(l, 0, v);
              const p1 = project(l, 1, v);
              return <line key={`v${v}`} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={`rgb(${tone})`} strokeOpacity={0.08} />;
            })}
            {/* a bright front edge with a light running along it */}
            <line x1={c[0]!.x} y1={c[0]!.y} x2={c[1]!.x} y2={c[1]!.y} stroke={`url(#ss-edge-${l})`} strokeWidth={2} />
            {!reduced && (
              <circle cx={c[0]!.x + (c[1]!.x - c[0]!.x) * ((t * 0.12 + l * 0.2) % 1)} cy={c[0]!.y} r={2.4} fill={`rgb(${tone})`} filter="url(#ss-glow)" />
            )}
            {/* layer label, left of the plane */}
            <text x={compact ? c[3]!.x : X0 - 18} y={compact ? c[3]!.y - 9 : c[0]!.y - PD / 2 + 2} textAnchor={compact ? 'start' : 'end'} fill={`rgb(${tone})`} fontSize={compact ? 15 : 12} fontWeight={700} letterSpacing="0.06em" paintOrder="stroke" stroke="rgb(var(--c-panel))" strokeWidth={compact ? 5 : 0} strokeLinejoin="round">
              {`L${l + 1} · ${LAYER_SHORT[l]}`}
            </text>
            <text x={X0 - 18} y={c[0]!.y - PD / 2 + 18} textAnchor="end" className="fill-ink-faint" fontSize={10.5} display={compact ? 'none' : undefined}>
              {LAYER_NOTE[l]}
            </text>
          </g>
        );
      })}

      {/* links between planes */}
      {edges.map((e) => {
        const a = byId.get(e.from)!;
        const b = byId.get(e.to)!;
        const pa = at(a);
        const pb = at(b);
        const y1 = pa.y - lift(a);
        const y2 = pb.y - lift(b);
        const d = `M${pa.x},${y1} C${pa.x},${y1 + GAP * 0.45} ${pb.x},${y2 - GAP * 0.45} ${pb.x},${y2}`;
        const on = focusOn(e.from) && focusOn(e.to);
        const appear = Math.min(layerAlpha(a.layer), layerAlpha(b.layer));
        if (!e.onPath)
          return <path key={`${e.from}>${e.to}`} d={d} fill="none" stroke="rgb(var(--c-line))" strokeOpacity={(on ? 0.16 : 0.04) * appear} strokeWidth={0.8} />;
        // packet position along the cubic
        const s = (t * 0.35 + hash(e.to)) % 1;
        const bez = (p0: number, p1: number, p2: number, p3: number): number =>
          (1 - s) ** 3 * p0 + 3 * (1 - s) ** 2 * s * p1 + 3 * (1 - s) * s * s * p2 + s ** 3 * p3;
        const px = bez(pa.x, pa.x, pb.x, pb.x);
        const py = bez(y1, y1 + GAP * 0.45, y2 - GAP * 0.45, y2);
        return (
          <g key={`${e.from}>${e.to}`} opacity={(on ? 1 : 0.12) * appear}>
            <path d={d} fill="none" stroke="rgb(var(--c-viz))" strokeOpacity={0.18} strokeWidth={5} />
            <path d={d} fill="none" stroke="rgb(var(--c-viz))" strokeWidth={1.4} strokeDasharray="4 5" className={reduced ? undefined : 'animate-flow'} />
            {!reduced && <circle cx={px} cy={py} r={2.6} fill="rgb(var(--c-viz))" filter="url(#ss-glow)" />}
          </g>
        );
      })}

      {/* link notes */}
      {[...linkNotes.entries()].map(([l, p]) => {
        const label = LINK_NOTE[l] ?? '';
        const w = label.length * 6.2 + 20;
        return (
          <g key={`note-${l}`} opacity={layerAlpha(l + 1) * (related ? 0.4 : 1)} pointerEvents="none">
            <rect x={p.x + 8} y={p.y - 10} width={w} height={20} rx={10} fill="rgb(var(--c-panel))" fillOpacity={0.92} stroke="rgb(var(--c-viz))" strokeOpacity={0.5} />
            <text x={p.x + 8 + w / 2} y={p.y + 4} textAnchor="middle" fill="rgb(var(--c-viz))" fontSize={10.5} fontWeight={600}>
              {label}
            </text>
          </g>
        );
      })}

      {/* nodes, back to front */}
      {[...layout.shown]
        .sort((a, b) => a.layer - b.layer || (layout.pos.get(b.id)!.v - layout.pos.get(a.id)!.v))
        .map((n) => {
          const p = at(n);
          const on = focusOn(n.id);
          const isSel = n.id === selected;
          const appear = layerAlpha(n.layer);
          const color = n.kind === 'vuln' || n.kind === 'more' ? sevColor(n) : `rgb(${LAYER_TONE[n.layer]})`;
          const h = lift(n);
          const severe = n.severity === 'critical' || n.severity === 'high';
          return (
            <g
              key={n.id}
              opacity={(on ? 1 : 0.18) * appear}
              className="cursor-pointer outline-none"
              role="button"
              tabIndex={0}
              aria-label={`${n.kind}: ${n.label}${n.sub ? `, ${n.sub}` : ''}${n.onPath ? ', on an exposure path' : ''}`}
              onClick={() => onSelect(n.id)}
              onPointerEnter={() => onHover(n.id)}
              onPointerLeave={() => onHover(null)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(n.id))}
            >
              {n.kind === 'internet' ? (
                // a glowing pyramid floating over the top plane
                <g filter="url(#ss-glow)">
                  <ellipse cx={p.x} cy={p.y} rx={26} ry={8} fill={color} opacity={0.25} />
                  <polygon points={`${p.x},${p.y - h - 20} ${p.x + 20},${p.y - h + 12} ${p.x - 20},${p.y - h + 12}`} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={1.6} />
                  <polygon points={`${p.x},${p.y - h - 6} ${p.x + 9},${p.y - h + 8} ${p.x - 9},${p.y - h + 8}`} fill={color} fillOpacity={0.6} />
                  {!reduced && <circle cx={p.x} cy={p.y - h} r={18 + ((t * 14) % 22)} fill="none" stroke={color} strokeOpacity={Math.max(0, 0.6 - ((t * 14) % 22) / 36)} />}
                </g>
              ) : h > 0 ? (
                // vulnerabilities: an orb on a stem, with its shadow on the plane
                <g>
                  <ellipse cx={p.x} cy={p.y} rx={7} ry={2.4} fill={color} opacity={0.35} />
                  <line x1={p.x} y1={p.y} x2={p.x} y2={p.y - h} stroke={color} strokeOpacity={0.5} strokeWidth={1} strokeDasharray="2 2" />
                  {severe && n.onPath && !reduced && (
                    <circle cx={p.x} cy={p.y - h} r={7 + ((t * 9 + hash(n.id) * 9) % 12)} fill="none" stroke={color} strokeOpacity={Math.max(0, 0.7 - ((t * 9 + hash(n.id) * 9) % 12) / 16)} />
                  )}
                  <circle cx={p.x} cy={p.y - h} r={isSel ? 9 : 6.5} fill={color} filter={severe ? 'url(#ss-glow)' : undefined} />
                  <circle cx={p.x} cy={p.y - h} r={isSel ? 9 : 6.5} fill="url(#ss-orb)" />
                  {isSel && <circle cx={p.x} cy={p.y - h} r={13} fill="none" stroke={color} strokeWidth={1.4} strokeDasharray="3 3" />}
                </g>
              ) : (
                // structure nodes: a diamond lying on the plane
                <g>
                  {isSel && <ellipse cx={p.x} cy={p.y} rx={16} ry={6} fill={color} opacity={0.3} filter="url(#ss-glow)" />}
                  <polygon
                    points={`${p.x},${p.y - 4.5} ${p.x + 8},${p.y} ${p.x},${p.y + 4.5} ${p.x - 8},${p.y}`}
                    fill={n.onPath ? color : 'rgb(var(--c-panel))'}
                    fillOpacity={n.onPath ? 0.85 : 1}
                    stroke={color}
                    strokeWidth={isSel ? 1.8 : 1.1}
                  />
                </g>
              )}
            </g>
          );
        })}

      {/* labels, placed so they never overlap: a label that would collide moves up, with a leader */}
      {(() => {
        const placed: { x: number; y: number; w: number; h: number }[] = [];
        const items = layout.shown
          .filter((n) => n.id === selected || labelled.has(n.id) || (related?.has(n.id) && (n.kind !== 'port' || related.size < 12)))
          .sort((a, b) => b.layer - a.layer || at(a).x - at(b).x);
        return items.map((n) => {
          const p = at(n);
          const h = lift(n);
          const color = n.kind === 'vuln' || n.kind === 'more' ? sevColor(n) : `rgb(${LAYER_TONE[n.layer]})`;
          const name = n.label.length > 26 ? `${n.label.slice(0, 25)}…` : n.label;
          const sub = n.sub ? (n.sub.length > 34 ? `${n.sub.slice(0, 33)}…` : n.sub) : null;
          const bw = Math.max(name.length * 6.3, (sub?.length ?? 0) * 5.3) + 22;
          const bh = sub ? 30 : 20;
          const ax = p.x;
          const ay = p.y - h;
          let bx = ax + 12;
          let by = ay - (n.kind === 'internet' ? 40 : 22);
          const hit = (): boolean => placed.some((r) => bx < r.x + r.w + 4 && bx + bw + 4 > r.x && by < r.y + r.h + 3 && by + bh + 3 > r.y);
          for (let k = 0; k < 6 && hit(); k++) by -= bh + 4;
          if (bx + bw > W - 4) bx = ax - 12 - bw;
          placed.push({ x: bx, y: by, w: bw, h: bh });
          const moved = by < ay - (n.kind === 'internet' ? 40 : 22);
          return (
            <g key={`lbl-${n.id}`} pointerEvents="none" opacity={layerAlpha(n.layer)}>
              {moved && <line x1={ax} y1={ay} x2={bx} y2={by + bh / 2} stroke={color} strokeOpacity={0.5} strokeWidth={0.8} strokeDasharray="2 2" />}
              <rect x={bx} y={by} width={bw} height={bh} rx={9} fill="rgb(var(--c-panel))" fillOpacity={0.95} stroke={color} strokeOpacity={0.5} />
              <circle cx={bx + 9} cy={by + 10} r={2.6} fill={color} />
              <text x={bx + 16} y={by + 14} className="fill-ink" fontSize={11} fontWeight={600}>
                {name}
              </text>
              {sub && (
                <text x={bx + 16} y={by + 25} className="fill-ink-faint" fontSize={9.5}>
                  {sub}
                </text>
              )}
            </g>
          );
        });
      })()}
    </svg>
    </div>
  );
}

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4, unclassified: 5 };
