import { useMemo, useState } from 'react';
import { SEVERITY_HEX } from '@/lib/format';
import { rank } from '@/lib/priority';
import type { Finding } from '@/lib/types';

const SIZE = 320;
const CENTER = SIZE / 2;
const INNER_R = 56;
const OUTER_R = 142;
const MAX_SPOKES = 48; // past this, individual wedges stop being legible

function polar(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function wedgePath(cx: number, cy: number, innerR: number, outerR: number, startAngle: number, endAngle: number): string {
  const [x1, y1] = polar(cx, cy, outerR, startAngle);
  const [x2, y2] = polar(cx, cy, outerR, endAngle);
  const [x3, y3] = polar(cx, cy, innerR, endAngle);
  const [x4, y4] = polar(cx, cy, innerR, startAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4} Z`;
}

/**
 * Open findings as a radial bar chart: clockwise from the top is rank order
 * (highest VISTA priority first), spoke length is CVSS. A real ranking of
 * real findings - not a decorative gauge.
 */
export function PriorityWheel({ findings, selectedId, onSelect }: { findings: Finding[]; selectedId: string | null; onSelect: (id: string) => void }): JSX.Element {
  const ranked = useMemo(() => rank(findings).slice(0, MAX_SPOKES), [findings]);
  const [hover, setHover] = useState<string | null>(null);
  const n = ranked.length;
  const gap = n > 1 ? Math.min(3, 180 / n) : 0;
  const step = n ? 360 / n : 0;
  const shown = ranked.find((r) => r.finding.id === hover) ?? ranked.find((r) => r.finding.id === selectedId) ?? ranked[0];

  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} role="img" aria-label="Findings ranked by priority, clockwise from the top">
        <circle cx={CENTER} cy={CENTER} r={OUTER_R + 6} fill="none" stroke="currentColor" className="text-line" strokeDasharray="2 6" />
        <circle cx={CENTER} cy={CENTER} r={INNER_R - 6} fill="none" stroke="currentColor" className="text-line" />
        {ranked.map((r, i) => {
          const start = i * step + gap / 2;
          const end = (i + 1) * step - gap / 2;
          const cvss = r.finding.cvss_score ?? r.finding.ai_cvss_score ?? r.priority.base;
          const outer = INNER_R + (Math.max(0, Math.min(10, cvss)) / 10) * (OUTER_R - INNER_R);
          const active = r.finding.id === selectedId || r.finding.id === hover;
          return (
            <path
              key={r.finding.id}
              d={wedgePath(CENTER, CENTER, INNER_R, outer, start, end)}
              fill={SEVERITY_HEX[r.finding.severity]}
              fillOpacity={active ? 0.95 : 0.6}
              stroke={active ? '#fff' : 'none'}
              strokeWidth={active ? 1 : 0}
              className="cursor-pointer transition-[fill-opacity] duration-150"
              onClick={() => onSelect(r.finding.id)}
              onMouseEnter={() => setHover(r.finding.id)}
              onMouseLeave={() => setHover((h) => (h === r.finding.id ? null : h))}
            >
              <title>
                #{i + 1} {r.finding.title} · CVSS {cvss.toFixed(1)}
              </title>
            </path>
          );
        })}
        <text x={CENTER} y={CENTER - 6} textAnchor="middle" className="fill-ink font-display text-[28px] font-semibold">
          {findings.length}
        </text>
        <text x={CENTER} y={CENTER + 16} textAnchor="middle" className="fill-ink-faint text-[11px] uppercase tracking-wider">
          open findings
        </text>
      </svg>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-2xs uppercase tracking-[0.12em] text-ink-faint">Clockwise from the top = highest priority first · spoke length = CVSS</p>
        {shown ? (
          <button onClick={() => onSelect(shown.finding.id)} className="block w-full max-w-sm rounded-lg border border-line bg-canvas/40 p-3 text-left hover:border-accent/40">
            <p className="font-mono text-2xs text-ink-faint">#{ranked.findIndex((r) => r.finding.id === shown.finding.id) + 1} of {ranked.length}</p>
            <p className="truncate text-[13px] font-medium text-ink">{shown.finding.title}</p>
            <p className="mt-0.5 font-mono text-2xs text-ink-faint">
              CVSS {(shown.finding.cvss_score ?? shown.finding.ai_cvss_score ?? shown.priority.base).toFixed(1)} · {shown.finding.target}
            </p>
          </button>
        ) : (
          <p className="text-xs text-ink-faint">No open findings to rank.</p>
        )}
        {ranked.length === MAX_SPOKES && findings.length > MAX_SPOKES && (
          <p className="text-2xs text-ink-faint">Showing the top {MAX_SPOKES} of {findings.length} - see the table below for the rest.</p>
        )}
      </div>
    </div>
  );
}
