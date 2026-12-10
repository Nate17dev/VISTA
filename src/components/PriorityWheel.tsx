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
  planned: 'rgb(var(--c-ai))',
  verify_failed: 'rgb(var(--sev-critical))',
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
          <stop offset="0%" stopColor="rgb(var(--c-accent))" stopOpacity={0.1} />
          <stop offset="60%" stopColor="rgb(var(--c-ai))" stopOpacity={0.04} />
          <stop offset="100%" stopColor="rgb(var(--c-panel))" stopOpacity={0} />
        </radialGradient>
        {/* each spoke fades in from the centre to its full colour at the tip */}
        {(['critical', 'high', 'medium', 'low', 'info', 'unclassified'] as const).map((sev) => (
          <radialGradient key={sev} id={`pw-${sev}`} cx={0} cy={0} r={rOf(10)} gradientUnits="userSpaceOnUse">
            <stop offset={BAR_IN / rOf(10)} stopColor={SEVERITY_HEX[sev]} stopOpacity={0.35} />
            <stop offset="1" stopColor={SEVERITY_HEX[sev]} stopOpacity={1} />
          </radialGradient>
        ))}
        <filter id="pw-shadow" x="-30%" y="-60%" width="160%" height="220%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="rgb(var(--shadow))" floodOpacity="0.3" />
        </filter>
      </defs>
      <circle r={RING_R + 8} fill="url(#pw-glow)" />

      {/* CVSS guide rings: faint, dashed, labelled in the gap at the top */}
      {[2, 4, 6, 8, 10].map((v) => (
        <g key={v}>
          <circle r={rOf(v)} fill="none" stroke="rgb(var(--c-line) / 0.12)" strokeDasharray="2 4" />
          <text x={8} y={-rOf(v) + 3} className="fill-ink-faint" fontSize={8} textAnchor="middle">
            {v}
          </text>
        </g>
      ))}

      {/* status track: one quiet ring; colour only where a finding has a plan or a failed fix */}
      <circle r={RING_R} fill="none" stroke="rgb(var(--c-line) / 0.12)" strokeWidth={2} />
      {ranked.map((r, i) => {
        const color = statusOf ? STATUS_ARC[statusOf(r.finding)] : null;
        if (!color) return null;
        const a0 = START + i * step + gap / 2;
        const a1 = START + (i + 1) * step - gap / 2;
        return <path key={`ring-${r.finding.id}`} d={arc(RING_R, a0, a1)} stroke={color} strokeWidth={4} strokeLinecap="round" fill="none" className="svg-draw" pathLength={1} />;
      })}

      {ranked.map((r, i) => {
        const a0 = START + i * step + gap / 2;
        const a1 = START + (i + 1) * step - gap / 2;
        const mid = (a0 + a1) / 2;
        const cvss = cvssOf(r.finding, r.priority.base);
        const active = r.finding.id === selectedId || r.finding.id === hover;
        const focus = hover !== null || selectedId !== null;
        const color = SEVERITY_HEX[r.finding.severity];
        const [dx, dy] = polar(DOT_R, mid);
        const exposed = isExposed(r.finding);
        return (
          <g key={r.finding.id}>
            <path
              d={wedge(BAR_IN, rOf(cvss), a0, a1)}
              fill={`url(#pw-${r.finding.severity})`}
              // a same-colour round-joined stroke softens the corners of each spoke
              stroke={color}
              strokeWidth={1.5}
              strokeLinejoin="round"
              opacity={active ? 1 : focus ? 0.45 : 0.92}
              style={{ animationDelay: `${i * 18}ms`, ...(active ? { filter: `drop-shadow(0 0 10px ${color})` } : {}) }}
              className="pw-spoke cursor-pointer transition-opacity duration-200"
              onClick={() => onSelect(r.finding.id)}
              onMouseEnter={() => setHover(r.finding.id)}
              onMouseLeave={() => setHover((h) => (h === r.finding.id ? null : h))}
            >
              <title>
                #{i + 1} {r.finding.title} · CVSS {cvss.toFixed(1)}
              </title>
            </path>
            {exposed ? (
              <circle cx={dx} cy={dy} r={2.4} fill="rgb(var(--c-accent))" />
            ) : (
              <circle cx={dx} cy={dy} r={1.6} fill="rgb(var(--c-line) / 0.35)" />
            )}
            {i < LABELLED &&
              (() => {
                const [lx, ly] = polar(LABEL_R, mid);
                return (
                  <text x={lx} y={ly} textAnchor="middle" dominantBaseline="central" className={active ? 'fill-ink' : 'fill-ink-muted'} fontSize={9.5} fontWeight={600}>
                    #{i + 1}
                  </text>
                );
              })()}
          </g>
        );
      })}

      {/* the centre dial: a clean disc with a thin accent ring */}
      <circle r={CORE_R} fill="rgb(var(--c-panel))" stroke="rgb(var(--c-line) / 0.18)" filter="url(#pw-shadow)" />
      <circle r={CORE_R - 7} fill="none" stroke="rgb(var(--c-accent) / 0.35)" strokeWidth={1.5} strokeDasharray="1 5" strokeLinecap="round" />
      <text y={2} textAnchor="middle" className="fill-ink font-display" fontSize={30} fontWeight={700}>
        {findings.length}
      </text>
      <text y={18} textAnchor="middle" className="fill-ink-faint" fontSize={9}>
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
              <polyline points={`${tx},${ty} ${tx + 14},${by + 46} ${bx},${by + 46}`} fill="none" stroke="rgb(var(--sev-critical))" strokeOpacity={0.6} strokeWidth={1} strokeDasharray="3 3" />
              <circle cx={tx} cy={ty} r={3} fill="rgb(var(--sev-critical))" />
              <rect x={bx} y={by} width={147} height={35} rx={9} fill="rgb(var(--c-panel))" stroke="rgb(var(--sev-critical) / 0.5)" filter="url(#pw-shadow)" />
              <text x={bx + 10} y={by + 14} className="fill-ink" fontSize={10} fontWeight={600}>
                #1 {title}
              </text>
              <text x={bx + 10} y={by + 27} fill="rgb(var(--sev-critical))" className="font-mono" fontSize={8.5}>
                CVSS {cvss.toFixed(1)} · {target}
              </text>
            </g>
          );
        })()}
    </svg>
  );
}
