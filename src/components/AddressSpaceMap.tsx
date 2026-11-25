import { useMemo } from 'react';
import { ACCENT_HEX, plural } from '@/lib/format';
import type { Block } from '@/lib/recon';

const CELL_W = 34;
const CELL_H = CELL_W / 2;
const MAX_H = 64;
const PAD = 24;
const MIN_W = 360;
const MAX_SCALE = 2;

/** Shade a hex color toward black (amount < 1) for the prism's side faces. */
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * amount));
  return `rgb(${c.join(' ')})`;
}

/**
 * The range as an isometric grid of blocks in Hilbert-curve order (network
 * neighbours stay visual neighbours). A block rises only where a finished
 * sweep found hosts; height = its open ports. A flat lit tile was probed and
 * nothing answered; a dark tile has never been swept.
 */
export function AddressSpaceMap({
  blocks,
  side,
  selected,
  onSelect,
}: {
  blocks: Block[];
  side: number;
  selected: string | null;
  onSelect: (cidr: string) => void;
}): JSX.Element {
  const maxPorts = Math.max(1, ...blocks.map((b) => b.openPorts));
  // A small range (a /32 is one block) still gets a canvas wide enough for
  // its label, and is never scaled up past ~2x - else one block fills the card.
  const width = Math.max(MIN_W, side * CELL_W + PAD * 2);
  const height = side * CELL_H + MAX_H + PAD * 2;
  const ox = width / 2;
  const oy = PAD + MAX_H + CELL_H / 2;

  // Back to front, so nearer prisms cover farther ones.
  const ordered = useMemo(() => [...blocks].sort((a, b) => a.x + a.y - (b.x + b.y) || a.x - b.x), [blocks]);
  const label = blocks.find((b) => b.cidr === selected);

  const center = (b: Block): [number, number] => [ox + ((b.x - b.y) * CELL_W) / 2, oy + ((b.x + b.y) * CELL_H) / 2];
  const heightOf = (b: Block): number => (b.hosts.length ? 8 + (b.openPorts / maxPorts) * (MAX_H - 8) : 0);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="mx-auto block h-auto w-full" style={{ maxWidth: width * MAX_SCALE }} role="img" aria-label="Address space by block, raised where hosts answered">
      {ordered.map((b) => {
        const [cx, cy] = center(b);
        const h = heightOf(b);
        const top = (lift: number): string =>
          [`${cx},${cy - lift - CELL_H / 2}`, `${cx + CELL_W / 2},${cy - lift}`, `${cx},${cy - lift + CELL_H / 2}`, `${cx - CELL_W / 2},${cy - lift}`].join(' ');
        const isSelected = b.cidr === selected;
        const base = b.hosts.length ? ACCENT_HEX : b.probed ? '#2a2a31' : '#141418';
        const stroke = isSelected ? '#ffffff' : b.hosts.length ? 'rgb(255 147 97 / 0.7)' : 'rgb(255 255 255 / 0.07)';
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
            {h > 0 && (
              <>
                <polygon
                  points={[`${cx - CELL_W / 2},${cy - h}`, `${cx},${cy - h + CELL_H / 2}`, `${cx},${cy + CELL_H / 2}`, `${cx - CELL_W / 2},${cy}`].join(' ')}
                  fill={shade(ACCENT_HEX, 0.55)}
                  stroke={stroke}
                  strokeWidth={isSelected ? 1.4 : 0.6}
                />
                <polygon
                  points={[`${cx},${cy - h + CELL_H / 2}`, `${cx + CELL_W / 2},${cy - h}`, `${cx + CELL_W / 2},${cy}`, `${cx},${cy + CELL_H / 2}`].join(' ')}
                  fill={shade(ACCENT_HEX, 0.38)}
                  stroke={stroke}
                  strokeWidth={isSelected ? 1.4 : 0.6}
                />
              </>
            )}
            <polygon points={top(h)} fill={base} fillOpacity={b.hosts.length ? 0.95 : 1} stroke={stroke} strokeWidth={isSelected ? 1.4 : 0.6} />
          </g>
        );
      })}
      {label && (() => {
        const [cx, cy] = center(label);
        const y = cy - heightOf(label) - CELL_H / 2 - 10;
        const text = `${label.cidr} · ${plural(label.hosts.length, 'host')} · ${plural(label.openPorts, 'port')}`;
        const w = text.length * 5.6 + 14;
        const x = Math.min(Math.max(cx - w / 2, 4), width - w - 4);
        return (
          <g pointerEvents="none">
            <line x1={cx} y1={y} x2={cx} y2={cy - heightOf(label) - CELL_H / 2} stroke="#ffffff" strokeOpacity={0.5} />
            <rect x={x} y={Math.max(2, y - 18)} width={w} height={18} rx={4} fill="#101012" stroke={ACCENT_HEX} strokeOpacity={0.7} />
            <text x={x + 7} y={Math.max(2, y - 18) + 12.5} className="fill-ink font-mono" fontSize={9.5}>
              {text}
            </text>
          </g>
        );
      })()}
    </svg>
  );
}
