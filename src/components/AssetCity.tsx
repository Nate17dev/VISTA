import { useMemo } from 'react';
import { plural } from '@/lib/format';
import { band, type AssetModel } from './AssetSkyline';

const CW = 58; // screen width of one grid cell
const CH = CW / 2;
const MAX_H = 110;
const PLATE_GAP = 1.2; // grid cells between subnet plates
const SPREAD = 1.7; // grid cells per tower on a plate, so plates read as ground, not a block

const iso = (gx: number, gy: number, z = 0): [number, number] => [(gx - gy) * (CW / 2), (gx + gy) * (CH / 2) - z];
const pts = (list: [number, number][]): string => list.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');

function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * amount)).join(' ')})`;
}

interface Placed {
  m: AssetModel;
  gx: number;
  gy: number;
  h: number;
}

interface Plate {
  label: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Assets as an isometric city: one floor plate per subnet (or parent domain),
 * one tower per asset. Tower height and colour are its risk score; a cyan
 * beacon marks an asset with the exposure signal. Positions within a plate
 * carry no meaning beyond grouping.
 */
export function AssetCity({
  models,
  selectedId,
  onSelect,
  fit,
}: {
  models: AssetModel[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Fill the parent box (scaled to fit) instead of sizing by width. */
  fit?: boolean;
}): JSX.Element {
  const { towers, plates, box } = useMemo(() => {
    const groups = new Map<string, AssetModel[]>();
    for (const m of models) groups.set(m.subnet, [...(groups.get(m.subnet) ?? []), m]);
    const ordered = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
    const cols = Math.max(1, Math.ceil(Math.sqrt(ordered.length)));
    const placedTowers: Placed[] = [];
    const placedPlates: Plate[] = [];
    let rowY = 0;
    let rowH = 0;
    let colX = 0;
    ordered.forEach(([label, items], i) => {
      if (i % cols === 0 && i > 0) {
        rowY += rowH + PLATE_GAP;
        rowH = 0;
        colX = 0;
      }
      const k = Math.max(1, Math.ceil(Math.sqrt(items.length)));
      const x0 = colX;
      const y0 = rowY;
      items
        .sort((a, b) => b.risk - a.risk)
        .forEach((m, j) => placedTowers.push({ m, gx: x0 + ((j % k) + 0.5) * SPREAD, gy: y0 + (Math.floor(j / k) + 0.5) * SPREAD, h: 14 + (m.risk / 100) * MAX_H }));
      placedPlates.push({ label, x0: x0 - 0.35, y0: y0 - 0.35, x1: x0 + k * SPREAD + 0.35, y1: y0 + Math.ceil(items.length / k) * SPREAD + 0.35 });
      colX += k * SPREAD + PLATE_GAP;
      rowH = Math.max(rowH, Math.ceil(items.length / k) * SPREAD);
    });
    const corners = placedPlates.flatMap((p) => [iso(p.x0, p.y0), iso(p.x1, p.y0), iso(p.x1, p.y1), iso(p.x0, p.y1)]);
    const tops = placedTowers.map((t) => iso(t.gx, t.gy, t.h + 40));
    const all = [...corners, ...tops];
    const minX = Math.min(...all.map((p) => p[0])) - 40;
    const maxX = Math.max(...all.map((p) => p[0])) + 40;
    const minY = Math.min(...all.map((p) => p[1])) - 30;
    const maxY = Math.max(...all.map((p) => p[1])) + 34;
    return {
      towers: placedTowers.sort((a, b) => a.gx + a.gy - (b.gx + b.gy)),
      plates: placedPlates,
      box: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
    };
  }, [models]);

  const selected = towers.find((t) => t.m.asset.id === selectedId);

  return (
    <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className={fit ? 'block h-full w-full' : 'mx-auto block h-auto w-full'} style={fit ? undefined : { maxHeight: 520, maxWidth: box.w * 1.6 }} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Assets as towers grouped by subnet; height is risk">
      <defs>
        <filter id="city-beacon" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
        <pattern id="city-grid" width={CW / 2} height={CH / 2} patternUnits="userSpaceOnUse">
          <path d={`M0 0 L${CW / 2} ${CH / 2}`} stroke="rgb(34 211 238 / 0.10)" strokeWidth="0.6" />
        </pattern>
      </defs>

      {plates.map((p) => {
        const a = iso(p.x0, p.y0);
        const b = iso(p.x1, p.y0);
        const c = iso(p.x1, p.y1);
        const d = iso(p.x0, p.y1);
        const lx = (d[0] + c[0]) / 2;
        const ly = (d[1] + c[1]) / 2 + 16;
        return (
          <g key={p.label}>
            <polygon points={pts([a, b, c, d])} fill="rgb(34 211 238 / 0.045)" stroke="rgb(34 211 238 / 0.35)" strokeWidth={1} />
            <polygon points={pts([a, b, c, d])} fill="url(#city-grid)" />
            <text x={lx} y={ly} textAnchor="middle" className="fill-accent/70 font-mono" fontSize={10.5} letterSpacing={1}>
              {p.label.toUpperCase()}
            </text>
          </g>
        );
      })}

      {towers.map(({ m, gx, gy, h }) => {
        const { color } = band(m.risk);
        const r = 0.42;
        const base = [iso(gx - r, gy - r), iso(gx + r, gy - r), iso(gx + r, gy + r), iso(gx - r, gy + r)];
        const top = base.map(([x, y]) => [x, y - h] as [number, number]);
        const active = m.asset.id === selectedId;
        const stroke = active ? '#ffffff' : shade(color, 1.15);
        const [bx, by] = iso(gx, gy, h);
        return (
          <g key={m.asset.id} className="cursor-pointer" onClick={() => onSelect(m.asset.id)} role="button" tabIndex={0}
            aria-label={`${m.asset.host}, risk ${m.risk}${m.exposed ? ', exposed' : ''}`}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(m.asset.id))}>
            <title>{`${m.asset.host} · risk ${m.risk}`}</title>
            {/* left face (max gy) */}
            <polygon points={pts([top[3], top[2], base[2], base[3]])} fill={shade(color, 0.62)} stroke={stroke} strokeWidth={active ? 1.4 : 0.5} />
            {/* right face (max gx) */}
            <polygon points={pts([top[2], top[1], base[1], base[2]])} fill={shade(color, 0.42)} stroke={stroke} strokeWidth={active ? 1.4 : 0.5} />
            {/* window bands */}
            {Array.from({ length: Math.floor(h / 14) }, (_, i) => {
              const z = 8 + i * 14;
              const l = [iso(gx - r, gy + r, z), iso(gx + r, gy + r, z)];
              return <line key={i} x1={l[0][0]} y1={l[0][1]} x2={l[1][0]} y2={l[1][1]} stroke="rgb(255 255 255 / 0.12)" strokeWidth={0.8} />;
            })}
            <polygon points={pts(top)} fill={color} stroke={stroke} strokeWidth={active ? 1.4 : 0.5} />
            {m.exposed && (
              <g pointerEvents="none">
                <ellipse cx={bx} cy={by - 16} rx={14} ry={7} fill="#22d3ee" opacity={0.35} filter="url(#city-beacon)" />
                <ellipse cx={bx} cy={by - 16} rx={9} ry={4.5} fill="none" stroke="#22d3ee" strokeOpacity={0.8} />
                <circle cx={bx} cy={by - 16} r={2.6} fill="#a5f3fc" />
                <line x1={bx} y1={by - 13} x2={bx} y2={by} stroke="#22d3ee" strokeOpacity={0.5} />
              </g>
            )}
          </g>
        );
      })}

      {selected && (() => {
        const [x, y] = iso(selected.gx, selected.gy, selected.h);
        const c = selected.m.counts;
        const line1 = `${selected.m.asset.name || selected.m.asset.host} · risk ${selected.m.risk}`;
        const line2 = `${c.critical} crit · ${c.high} high · ${c.medium} med`;
        const w = Math.max(line1.length, line2.length) * 6.4 + 22;
        const lx = x + 30;
        const ly = y - 46;
        return (
          <g pointerEvents="none">
            <line x1={x} y1={y - 6} x2={lx} y2={ly + 18} stroke="#e6edf7" strokeOpacity={0.6} />
            <rect x={lx} y={ly} width={w} height={36} rx={5} fill="#0b1019" stroke="#22d3ee" strokeOpacity={0.6} />
            <text x={lx + 10} y={ly + 15} className="fill-ink" fontSize={11} fontWeight={600}>
              {line1}
            </text>
            <text x={lx + 10} y={ly + 28} className="fill-ink-faint font-mono" fontSize={9.5}>
              {line2}
            </text>
          </g>
        );
      })()}
      <desc>{plural(models.length, 'asset')}</desc>
    </svg>
  );
}
