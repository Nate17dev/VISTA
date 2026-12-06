import { useMemo, useState } from 'react';
import { SEVERITY_HEX } from '@/lib/format';
import { rank } from '@/lib/priority';
import type { Finding } from '@/lib/types';
import { isExposed } from '@/pages/vulnerabilities/shared';

/* Geometry in CSS px, measured from design/references-1600/03 (centre = 0,0). */
const CORE_R = 54; // the centre dial
const BAR_IN = 60; // where every bar starts
const R0 = 70; // radius of CVSS 0 on the scale
const PER_POINT = 11.3; // px per CVSS point: CVSS 10 reaches 183
const DOT_R = 196; // exposure dots
const RING_R = 205; // status ring
const LABEL_R = 226; // #1 … #6
const START = 10; // degrees: the gap at the top holds the 2-10 scale
const END = 350;
const MAX_SPOKES = 48;
const LABELLED = 6;
const VIEW = { x: -262, y: -252, w: 560, h: 500 };

export type WheelStatus = 'open' | 'planned' | 'verify_failed' | 'other';

const STATUS_ARC: Record<WheelStatus, string | null> = {
  open: null,
  other: null,
  planned: '#8b7bff',
  verify_failed: '#f0506e',
};

const rOf = (cvss: number): number => R0 + Math.max(0, Math.min(10, cvss)) * PER_POINT;

function polar(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(rad), r * Math.sin(rad)];
}

function wedge(innerR: number, outerR: number, a0: number, a1: number): string {
  const [x1, y1] = polar(outerR, a0);
  const [x2, y2] = polar(outerR, a1);
  const [x3, y3] = polar(innerR, a1);
  const [x4, y4] = polar(innerR, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4} Z`;
}

function arc(r: number, a0: number, a1: number): string {
  const [x1, y1] = polar(r, a0);
  const [x2, y2] = polar(r, a1);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

/**
 * Open findings as a radial bar chart: clockwise from the top is VISTA's
 * priority rank, spoke length is CVSS, colour is severity. The outer dots
 * mark findings with a real exposure signal (lib/exposure.ts) - filled when
 * exposed, hollow when not. The outer ring's arcs are each finding's status
 * (planned = a remediation plan exists, red = the fix failed verification).
 */
export function PriorityWheel({
  findings,
  selectedId,
  onSelect,
  statusOf,
}: {
  findings: Finding[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  statusOf?: (f: Finding) => WheelStatus;
}): JSX.Element {
  const ranked = useMemo(() => rank(findings).slice(0, MAX_SPOKES), [findings]);
  const [hover, setHover] = useState<string | null>(null);
  const n = ranked.length;
  const step = n ? (END - START) / n : 0;
  const gap = n > 1 ? Math.min(3.2, step * 0.22) : 0;
  const cvssOf = (f: Finding, base: number): number => f.cvss_score ?? f.ai_cvss_score ?? base;
  const top = ranked[0];

  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      width={VIEW.w}
      height={VIEW.h}
      className="block h-auto max-w-full overflow-visible"
      role="img"
      aria-label="Open findings ranked by priority, clockwise from the top; spoke length is CVSS"
    >
      <defs>
        <radialGradient id="pw-glow">
          <stop offset="0%" stopColor="#f0506e" stopOpacity={0.13} />
          <stop offset="55%" stopColor="#8b7bff" stopOpacity={0.05} />
          <stop offset="100%" stopColor="#0b1424" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle r={RING_R - 4} fill="url(#pw-glow)" />
      <circle r={RING_R - 16} fill="none" stroke="rgb(120 150 200 / 0.07)" />
      <circle r={R0 + 5 * PER_POINT} fill="none" stroke="rgb(120 150 200 / 0.05)" />

      {/* the CVSS scale, in the gap at the top */}
      {[10, 8, 6, 4, 2].map((v) => (
        <text key={v} x={8} y={-rOf(v) + 3} className="fill-ink-faint" fontSize={8} textAnchor="middle">
          {v}
        </text>
      ))}

      {/* status ring: dashed segments, one per finding, coloured by status */}
      {ranked.map((r, i) => {
        const a0 = START + i * step + gap / 2;
        const a1 = START + (i + 1) * step - gap / 2;
        const color = statusOf ? STATUS_ARC[statusOf(r.finding)] : null;
        return (
          <path
            key={`ring-${r.finding.id}`}
            d={arc(RING_R, a0 + step * 0.18, a1 - step * 0.18)}
            stroke={color ?? 'rgb(120 150 200 / 0.32)'}
            strokeWidth={color ? 3 : 2.4}
            strokeLinecap="round"
            fill="none"
            style={color ? { filter: `drop-shadow(0 0 4px ${color})` } : undefined}
          />
        );
      })}

      {ranked.map((r, i) => {
        const a0 = START + i * step + gap / 2;
        const a1 = START + (i + 1) * step - gap / 2;
        const mid = (a0 + a1) / 2;
        const cvss = cvssOf(r.finding, r.priority.base);
        const active = r.finding.id === selectedId || r.finding.id === hover;
        const color = SEVERITY_HEX[r.finding.severity];
        const [dx, dy] = polar(DOT_R, mid);
        const exposed = isExposed(r.finding);
        return (
          <g key={r.finding.id}>
            <path
              d={wedge(BAR_IN, rOf(cvss), a0, a1)}
              fill={color}
              fillOpacity={active ? 1 : 0.9}
              stroke={active ? '#fff' : 'none'}
              strokeWidth={active ? 1.2 : 0}
              style={active ? { filter: `drop-shadow(0 0 8px ${color})` } : undefined}
              className="cursor-pointer transition-[fill-opacity] duration-150"
              onClick={() => onSelect(r.finding.id)}
              onMouseEnter={() => setHover(r.finding.id)}
              onMouseLeave={() => setHover((h) => (h === r.finding.id ? null : h))}
            >
              <title>
                #{i + 1} {r.finding.title} · CVSS {cvss.toFixed(1)}
              </title>
            </path>
            {exposed ? (
              <circle cx={dx} cy={dy} r={2.6} fill="#22d3ee" style={{ filter: 'drop-shadow(0 0 3px #22d3ee)' }} />
            ) : (
              <circle cx={dx} cy={dy} r={2.4} fill="none" stroke="rgb(120 150 200 / 0.45)" strokeWidth={1} />
            )}
            {i < LABELLED &&
              (() => {
                const [lx, ly] = polar(LABEL_R, mid);
                return (
                  <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" className="fill-ink" fontSize={9.5} fontWeight={600}>
                    #{i + 1}
                  </text>
                );
              })()}
          </g>
        );
      })}

      {/* the centre dial */}
      <circle r={CORE_R} fill="#0d1526" stroke="rgb(120 150 200 / 0.16)" />
      {Array.from({ length: 22 }, (_, i) => {
        const [x, y] = polar(42, i * (360 / 22));
        return <circle key={i} cx={x} cy={y} r={1.9} fill="#e6edf7" fillOpacity={0.9} />;
      })}
      <text y={-1} textAnchor="middle" className="fill-ink font-display" fontSize={27} fontWeight={600}>
        {findings.length}
      </text>
      <text y={16} textAnchor="middle" className="fill-ink-muted" fontSize={9.5}>
        open findings
      </text>

      {/* callout for #1 */}
      {top &&
        (() => {
          const cvss = cvssOf(top.finding, top.priority.base);
          const mid = START + step / 2;
          const [tx, ty] = polar(rOf(cvss), mid);
          const bx = 131;
          const by = -232;
          const title = top.finding.title.length > 22 ? `${top.finding.title.slice(0, 21)}…` : top.finding.title;
          const target = (top.finding.target ?? '').length > 14 ? `${(top.finding.target ?? '').slice(0, 13)}…` : top.finding.target;
          return (
            <g pointerEvents="none">
              <line x1={tx} y1={ty} x2={bx} y2={by + 35} stroke="#e6edf7" strokeOpacity={0.55} strokeWidth={0.8} />
              <rect x={bx} y={by} width={147} height={35} rx={3} fill="#1a0c16" fillOpacity={0.92} stroke="#f0506e" strokeOpacity={0.85} />
              <text x={bx + 10} y={by + 14} className="fill-ink" fontSize={10} fontWeight={600}>
                #1 {title}
              </text>
              <text x={bx + 10} y={by + 27} fill="#f0506e" className="font-mono" fontSize={8.5}>
                CVSS {cvss.toFixed(1)} · {target}
              </text>
            </g>
          );
        })()}
    </svg>
  );
}
