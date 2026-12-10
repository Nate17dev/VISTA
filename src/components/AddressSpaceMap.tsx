import { useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { plural } from '@/lib/format';
import type { Block } from '@/lib/recon';

const CELL_W = 40;
const CELL_H = CELL_W / 2;
const MAX_H = 90;
const PAD = 24;
const LABEL_BAND = 80;
const MIN_W = 420;
const MAX_SCALE = 2;
const MAX_CALLOUTS = 5;

const AUTH = { hue: 'var(--c-accent)', label: 'rgb(var(--c-accent))' };
const OUT = { hue: 'var(--sev-medium)', label: 'rgb(var(--sev-medium))' };

export type BlockScope = 'authorized' | 'unverified';

/**
 * The range as an isometric grid of blocks in Hilbert-curve order (network
 * neighbours stay visual neighbours). A block rises only where a finished
 * sweep found hosts; height = its open ports. Cyan = at least one host in it is an
 * authorized asset; amber = none is (outside scope). A lit tile was probed
 * and nothing answered; a dark tile has never been swept.
 */
export function AddressSpaceMap({
  blocks,
  side,
  selected,
  onSelect,
  scopeOf,
  sweepStart,
  fit,
}: {
  blocks: Block[];
  side: number;
  selected: string | null;
  onSelect: (cidr: string) => void;
  scopeOf: (b: Block) => BlockScope | null;
  /** Hilbert index where the latest sweep's block begins, marked "sweep start". */
  sweepStart?: number | null;
  /** Fill the parent box, scaled to fit, instead of sizing by width. */
  fit?: boolean;
}): JSX.Element {
  const maxPorts = Math.max(1, ...blocks.map((b) => b.openPorts));
  // A small range (a /32 is one block) still gets a canvas wide enough for its
  // labels, and is never scaled up past ~2x - else one block fills the card.
  // Fitted into a panel, the canvas is just the plane plus room for callouts and towers.
  const height = LABEL_BAND + side * CELL_H + MAX_H + PAD * 2;
  // Fitted into a panel, the canvas takes the panel's wide shape so callouts can spread out.
  const width = fit ? Math.max(side * CELL_W + PAD * 2 + 40, height * 2.05) : Math.max(MIN_W, side * CELL_W + PAD * 2 + 120);
  const ox = width / 2;
  const oy = LABEL_BAND + PAD + MAX_H + CELL_H / 2;

  const ordered = useMemo(() => [...blocks].sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x), [blocks]);
  const center = (b: Block): [number, number] => [ox + ((b.x - b.y) * CELL_W) / 2, oy + ((b.x + b.y) * CELL_H) / 2];
  const heightOf = (b: Block): number => (b.hosts.length ? 10 + (b.openPorts / maxPorts) * (MAX_H - 10) : 0);

  // Callouts for the busiest blocks (and the selected one), spread across a top band.
  const callouts = useMemo(() => {
    const busy = blocks.filter((b) => b.hosts.length).sort((a, b) => b.openPorts - a.openPorts || b.hosts.length - a.hosts.length);
    const picked = busy.slice(0, MAX_CALLOUTS);
    const sel = blocks.find((b) => b.cidr === selected);
    if (sel && sel.hosts.length && !picked.includes(sel)) picked[picked.length - 1] = sel;
    return picked.map((b) => ({ b, cx: center(b)[0] })).sort((a, b) => a.cx - b.cx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocks, selected, width]);

  const start = sweepStart != null ? blocks.find((b) => b.index === sweepStart) : null;

  const reduced = useReducedMotion();
  // the plane's four corners, for the sweep beam's clip
  const corner = (x: number, y: number): string => `${ox + ((x - y) * CELL_W) / 2},${oy + ((x + y) * CELL_H) / 2}`;
  const plane = [corner(-0.5, -0.5), corner(side - 0.5, -0.5), corner(side - 0.5, side - 0.5), corner(-0.5, side - 0.5)].join(' ');
  const planeTop = oy - CELL_H / 2;
  const planeBottom = oy + side * CELL_H - CELL_H / 2;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={fit ? 'absolute inset-x-0 bottom-[26px] top-[52px] block h-[calc(100%-78px)] w-full' : 'mx-auto block h-auto w-full'}
      style={fit ? undefined : { maxWidth: width * MAX_SCALE }}
      preserveAspectRatio="xMidYMid meet"
      role="img" aria-label="Address space by block, raised where hosts answered">
      <defs>
        <filter id="asm-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="asm-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <filter id="asm-shadow" x="-30%" y="-60%" width="160%" height="220%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="rgb(var(--shadow))" floodOpacity="0.25" />
        </filter>
        <clipPath id="asm-plane">
          <polygon points={plane} />
        </clipPath>
        <linearGradient id="asm-beam" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="rgb(var(--c-accent))" stopOpacity="0" />
          <stop offset="0.85" stopColor="rgb(var(--c-accent))" stopOpacity="0.28" />
          <stop offset="1" stopColor="rgb(var(--c-accent))" stopOpacity="0.9" />
        </linearGradient>
        {[AUTH, OUT].map((c, i) => (
          <g key={i}>
            <linearGradient id={`asm-face-l-${i}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={`rgb(${c.hue})`} stopOpacity="0.85" />
              <stop offset="1" stopColor={`rgb(${c.hue})`} stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id={`asm-face-r-${i}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={`rgb(${c.hue})`} stopOpacity="0.55" />
              <stop offset="1" stopColor={`rgb(${c.hue})`} stopOpacity="0.05" />
            </linearGradient>
          </g>
        ))}
      </defs>

      {/* the plane: a soft base glow, then tiles that ripple outward from the corner */}
      <polygon points={plane} fill="rgb(var(--c-accent) / 0.05)" filter="url(#asm-soft)" />
      {ordered.map((b) => {
        const [cx, cy] = center(b);
        const pts = [`${cx},${cy - CELL_H / 2 + 1}`, `${cx + CELL_W / 2 - 2},${cy}`, `${cx},${cy + CELL_H / 2 - 1}`, `${cx - CELL_W / 2 + 2},${cy}`].join(' ');
        return (
          <polygon
            key={`t-${b.cidr}`}
            points={pts}
            className={reduced ? undefined : 'asm-tile'}
            style={{ animationDelay: `${(b.x + b.y) * 0.12}s` }}
            fill={b.probed ? 'rgb(var(--c-ink) / 0.07)' : 'rgb(var(--c-ink) / 0.03)'}
            stroke="rgb(var(--c-ink) / 0.08)"
            strokeWidth={0.6}
          />
        );
      })}

      {/* a scan beam sweeping across the plane */}
      {!reduced && (
        <g clipPath="url(#asm-plane)" pointerEvents="none">
          <rect x={0} y={planeTop - 60} width={width} height={60} fill="url(#asm-beam)">
            <animate attributeName="y" values={`${planeTop - 60};${planeBottom}`} dur="4.5s" repeatCount="indefinite" />
          </rect>
        </g>
      )}

      {ordered.map((b) => {
        const [cx, cy] = center(b);
        const h = heightOf(b);
        if (h <= 0) return null;
        const isSelected = b.cidr === selected;
        const scope = scopeOf(b);
        const k = scope === 'unverified' ? 1 : 0;
        const c = k ? OUT : AUTH;
        const top = (lift: number): string =>
          [`${cx},${cy - lift - CELL_H / 2}`, `${cx + CELL_W / 2},${cy - lift}`, `${cx},${cy - lift + CELL_H / 2}`, `${cx - CELL_W / 2},${cy - lift}`].join(' ');
        return (
          <g
            key={b.cidr}
            className="group cursor-pointer outline-none"
            onClick={() => onSelect(b.cidr)}
            role="button"
            tabIndex={0}
            aria-label={`${b.cidr}: ${b.hosts.length} hosts, ${b.openPorts} open ports${b.probed ? '' : ', not swept yet'}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(b.cidr))}
          >
            <title>
              {b.cidr} · {b.hosts.length} hosts · {b.openPorts} open ports
            </title>
            {/* footprint glow */}
            <ellipse cx={cx} cy={cy + 2} rx={CELL_W * 0.7} ry={CELL_H * 0.7} fill={c.label} opacity={isSelected ? 0.45 : 0.22} filter="url(#asm-soft)" />
            {/* the tower rises from its tile */}
            <g className={reduced ? undefined : 'asm-rise'} style={{ animationDelay: `${0.2 + (b.x + b.y) * 0.07}s`, transformOrigin: `${cx}px ${cy + CELL_H / 2}px` }}>
              <g className="transition-transform duration-300 group-hover:-translate-y-[4px]">
                <polygon points={[`${cx - CELL_W / 2},${cy - h}`, `${cx},${cy - h + CELL_H / 2}`, `${cx},${cy + CELL_H / 2}`, `${cx - CELL_W / 2},${cy}`].join(' ')} fill={`url(#asm-face-l-${k})`} />
                <polygon points={[`${cx},${cy - h + CELL_H / 2}`, `${cx + CELL_W / 2},${cy - h}`, `${cx + CELL_W / 2},${cy}`, `${cx},${cy + CELL_H / 2}`].join(' ')} fill={`url(#asm-face-r-${k})`} />
                {/* bright vertical edges */}
                <line x1={cx} y1={cy - h + CELL_H / 2} x2={cx} y2={cy + CELL_H / 2} stroke={c.label} strokeOpacity={0.9} strokeWidth={1} />
                <polygon points={top(h)} fill={c.label} fillOpacity={0.95} stroke="rgb(255 255 255 / 0.5)" strokeWidth={0.8} filter={isSelected ? 'url(#asm-glow)' : undefined} />
                {/* data levels: one faint ring per quarter of the height */}
                {[0.25, 0.5, 0.75].filter((f) => h * f > 8).map((f) => (
                  <polyline key={f} points={[`${cx - CELL_W / 2},${cy - h * f}`, `${cx},${cy - h * f + CELL_H / 2}`, `${cx + CELL_W / 2},${cy - h * f}`].join(' ')} fill="none" stroke={c.label} strokeOpacity={0.25} strokeWidth={0.6} />
                ))}
                {isSelected && !reduced && (
                  <ellipse cx={cx} cy={cy - h} rx={CELL_W / 2} ry={CELL_H / 2} fill="none" stroke={c.label} strokeWidth={1.4}>
                    <animate attributeName="rx" values={`${CELL_W / 2};${CELL_W}`} dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="ry" values={`${CELL_H / 2};${CELL_H}`} dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0" dur="1.6s" repeatCount="indefinite" />
                  </ellipse>
                )}
              </g>
            </g>
          </g>
        );
      })}

      {start && (() => {
        const [cx, cy] = center(start);
        return (
          <g pointerEvents="none">
            {!reduced && (
              <circle cx={cx} cy={cy} r={5} fill="none" stroke="rgb(var(--c-ink))" strokeWidth={1.2}>
                <animate attributeName="r" values="4;14" dur="1.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;0" dur="1.8s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={cx} cy={cy} r={4} fill="rgb(var(--c-ink))" />
            <rect x={cx + 9} y={cy - 9} width={74} height={18} rx={9} fill="rgb(var(--c-panel))" stroke="rgb(var(--c-line) / 0.2)" />
            <text x={cx + 46} y={cy + 4} textAnchor="middle" className="fill-ink-muted" fontSize={10} fontWeight={500}>
              sweep start
            </text>
          </g>
        );
      })()}

      {callouts.map(({ b }, i) => {
        const [cx, cy] = center(b);
        const scope = scopeOf(b);
        const color = scope === 'unverified' ? OUT.label : AUTH.label;
        const w = Math.max(b.cidr.length, 16) * 6.6 + 34;
        const slot = (width - PAD * 2) / Math.max(1, callouts.length);
        const x = Math.min(Math.max(PAD + slot * i + (slot - w) / 2, 4), width - w - 4);
        const y = PAD + (i % 2) * 38;
        const sub = scope === 'unverified' ? `${plural(b.hosts.length, 'host')} · outside scope` : `${plural(b.hosts.length, 'host')} · ${plural(b.openPorts, 'port')}`;
        const tx = cx;
        const ty = cy - heightOf(b) - 3;
        const sx = x + w / 2;
        const sy = y + 36;
        const leader = `M ${sx} ${sy} C ${sx} ${sy + 40}, ${tx} ${ty - 50}, ${tx} ${ty}`;
        const on = b.cidr === selected;
        return (
          <g key={b.cidr} pointerEvents="none" className={reduced ? undefined : 'svg-pop'} style={{ animationDelay: `${0.5 + i * 0.1}s` }}>
            <path d={leader} fill="none" stroke={color} strokeOpacity={0.55} strokeWidth={1} strokeDasharray="3 4" className={reduced ? undefined : 'animate-flow'} />
            <circle cx={tx} cy={ty} r={3} fill={color} />
            <rect x={x} y={y} width={w} height={36} rx={12} fill="rgb(var(--c-panel))" stroke={on ? color : 'rgb(var(--c-line) / 0.16)'} strokeWidth={on ? 1.4 : 1} filter="url(#asm-shadow)" />
            <rect x={x + 10} y={y + 10} width={4} height={16} rx={2} fill={color} />
            <text x={x + 22} y={y + 16} className="fill-ink" fontSize={11.5} fontWeight={600} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {b.cidr}
            </text>
            <text x={x + 22} y={y + 29} fill={color} fontSize={10}>
              {sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
