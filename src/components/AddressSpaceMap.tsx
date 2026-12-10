import { useMemo } from 'react';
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

const CYAN = { top: 'rgb(var(--c-accent) / 0.55)', left: 'rgb(var(--c-accent) / 0.32)', right: 'rgb(var(--c-accent) / 0.2)', edge: 'rgb(103 232 249 / 0.85)', label: 'rgb(var(--c-accent))' };
const AMBER = { top: 'rgb(var(--sev-medium) / 0.6)', left: 'rgb(var(--sev-medium) / 0.36)', right: 'rgb(var(--sev-medium) / 0.22)', edge: 'rgb(245 210 90 / 0.9)', label: 'rgb(var(--sev-medium))' };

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

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={fit ? 'absolute inset-x-0 bottom-[26px] top-[52px] block h-[calc(100%-78px)] w-full' : 'mx-auto block h-auto w-full'}
      style={fit ? undefined : { maxWidth: width * MAX_SCALE }}
      preserveAspectRatio="xMidYMid meet"
      role="img" aria-label="Address space by block, raised where hosts answered">
      <defs>
        <filter id="asm-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {ordered.map((b) => {
        const [cx, cy] = center(b);
        const h = heightOf(b);
        const top = (lift: number): string =>
          [`${cx},${cy - lift - CELL_H / 2}`, `${cx + CELL_W / 2},${cy - lift}`, `${cx},${cy - lift + CELL_H / 2}`, `${cx - CELL_W / 2},${cy - lift}`].join(' ');
        const isSelected = b.cidr === selected;
        const scope = scopeOf(b);
        const c = scope === 'unverified' ? AMBER : CYAN;
        const tile = b.probed ? 'rgb(30 64 110 / 0.35)' : 'rgb(20 34 58 / 0.4)';
        const tileEdge = 'rgb(56 120 190 / 0.35)';
        return (
          <g
            key={b.cidr}
            className="cursor-pointer"
            onClick={() => onSelect(b.cidr)}
            role="button"
            tabIndex={0}
            aria-label={`${b.cidr}: ${b.hosts.length} hosts, ${b.openPorts} open ports${b.probed ? '' : ', not swept yet'}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(b.cidr))}
          >
            <title>
              {b.cidr} · {b.hosts.length ? `${b.hosts.length} hosts · ${b.openPorts} open ports` : b.probed ? 'swept · no host answered' : 'not swept yet'}
            </title>
            <polygon points={top(0)} fill={tile} stroke={tileEdge} strokeWidth={0.7} />
            {h > 0 && (
              <g filter={isSelected ? 'url(#asm-glow)' : undefined}>
                <polygon
                  points={[`${cx - CELL_W / 2},${cy - h}`, `${cx},${cy - h + CELL_H / 2}`, `${cx},${cy + CELL_H / 2}`, `${cx - CELL_W / 2},${cy}`].join(' ')}
                  fill={c.left}
                  stroke={c.edge}
                  strokeWidth={0.8}
                />
                <polygon
                  points={[`${cx},${cy - h + CELL_H / 2}`, `${cx + CELL_W / 2},${cy - h}`, `${cx + CELL_W / 2},${cy}`, `${cx},${cy + CELL_H / 2}`].join(' ')}
                  fill={c.right}
                  stroke={c.edge}
                  strokeWidth={0.8}
                />
                <polygon points={top(h)} fill={c.top} stroke={isSelected ? 'rgb(var(--c-ink))' : c.edge} strokeWidth={isSelected ? 1.4 : 0.9} />
                <circle cx={cx} cy={cy - h} r={2.2} fill={c.label} />
              </g>
            )}
          </g>
        );
      })}

      {start && (() => {
        const [cx, cy] = center(start);
        return (
          <g pointerEvents="none">
            <circle cx={cx} cy={cy} r={4} fill="#ffffff" filter="url(#asm-glow)" />
            <text x={cx + 9} y={cy + 4} className="fill-ink-muted" fontSize={10}>
              sweep start
            </text>
          </g>
        );
      })()}

      {callouts.map(({ b }, i) => {
        const [cx, cy] = center(b);
        const scope = scopeOf(b);
        const color = scope === 'unverified' ? AMBER.label : CYAN.label;
        const w = Math.max(b.cidr.length, 16) * 6.4 + 18;
        const slot = (width - PAD * 2) / Math.max(1, callouts.length);
        const x = Math.min(Math.max(PAD + slot * i + (slot - w) / 2, 4), width - w - 4);
        const y = PAD + (i % 2) * 34;
        const sub = scope === 'unverified' ? `${plural(b.hosts.length, 'host')} · outside scope` : `${plural(b.hosts.length, 'host')} · ${plural(b.openPorts, 'port')}`;
        return (
          <g key={b.cidr} pointerEvents="none">
            <line x1={x + w / 2} y1={y + 32} x2={cx} y2={cy - heightOf(b) - 2} stroke={color} strokeOpacity={0.7} strokeWidth={0.9} />
            <rect x={x} y={y} width={w} height={32} rx={3} fill="rgb(var(--c-canvas) / 0.85)" stroke={color} strokeOpacity={b.cidr === selected ? 1 : 0.75} />
            <text x={x + 9} y={y + 14} className="fill-ink font-mono" fontSize={11} fontWeight={600}>
              {b.cidr}
            </text>
            <text x={x + 9} y={y + 26} fill={color} fontSize={9.5}>
              {sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
