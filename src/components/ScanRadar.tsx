import { useMemo } from 'react';
import { SCANNER_LABEL, SEVERITY_HEX, cn } from '@/lib/format';
import { jobPercent, jobState, enginesFor } from '@/lib/pipeline';
import type { Finding, ScanJob, ScannerInfo, Severity } from '@/lib/types';
import type { EngineModel } from './ScanChamber';

const SIZE = 220;
const CENTER = SIZE / 2;
const RING_GAP = 20;
const INNER_R = 44;

function polar(cx: number, cy: number, r: number, angleDeg: number): [number, number] {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const [x1, y1] = polar(cx, cy, r, startAngle);
  const [x2, y2] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
}

interface RingModel {
  scanner: ReturnType<typeof enginesFor>[number];
  r: number;
  job: ScanJob | null;
  /** null = indeterminate (scanner reports no percent while active) - never fabricated. */
  percent: number | null;
  state: 'done' | 'active' | 'failed' | 'cancelled' | 'unavailable' | 'waiting';
  blips: { severity: Severity; angle: number }[];
}

/**
 * One ring per scanner engine, drawn from real per-job state only: fill angle
 * is the job's own reported percent (never elapsed time), a dashed dim ring
 * means the engine didn't run this scan, and blips are that job's own
 * findings positioned by real severity - not decoration.
 */
export function ScanRadar({ jobs, findings, scanners }: { jobs: ScanJob[]; findings: Finding[]; scanners?: ScannerInfo[] }): JSX.Element {
  const rings = useMemo<RingModel[]>(() => {
    return enginesFor(jobs).map((name, i) => {
      const job = jobs.find((j) => j.scanner === name) ?? null;
      const r = INNER_R + i * RING_GAP;
      if (!job) {
        const info = scanners?.find((s) => s.name === name);
        return { scanner: name, r, job: null, percent: null, state: info && !info.available ? 'unavailable' : 'waiting', blips: [] };
      }
      const js = jobState(job.status);
      const state = js === 'done' ? 'done' : js === 'active' ? 'active' : js === 'cancelled' ? 'cancelled' : js === 'waiting' ? 'waiting' : 'failed';
      const percent = state === 'done' ? 100 : jobPercent(job);
      const own = findings.filter((f) => f.job_id === job.id);
      const bySeverity = new Map<Severity, number>();
      for (const f of own) bySeverity.set(f.severity, (bySeverity.get(f.severity) ?? 0) + 1);
      const severities = [...bySeverity.keys()];
      const blips = severities.map((severity, si) => ({ severity, angle: ((si + 1) / (severities.length + 1)) * (percent ?? 100) * 3.6 }));
      return { scanner: name, r, job, percent, state, blips };
    });
  }, [jobs, findings, scanners]);

  const totalFindings = jobs.reduce((n, j) => n + j.findings_count, 0);
  const overall = jobs.length ? Math.round(rings.reduce((sum, r) => sum + (r.state === 'done' ? 100 : r.state === 'failed' || r.state === 'cancelled' ? 100 : r.percent ?? 0), 0) / rings.length) : null;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} role="img" aria-label="Scan progress by engine, one ring per scanner">
        {rings.map((ring) => (
          <g key={ring.scanner}>
            <circle cx={CENTER} cy={CENTER} r={ring.r} fill="none" stroke="currentColor" className="text-line" strokeWidth={1} strokeDasharray={ring.state === 'unavailable' || ring.state === 'waiting' ? '2 5' : undefined} />
            {ring.state === 'done' && <circle cx={CENTER} cy={CENTER} r={ring.r} fill="none" stroke="var(--accent,rgb(var(--c-viz)))" className="text-accent" strokeWidth={2} />}
            {ring.state === 'active' && ring.percent !== null && (
              <path d={arcPath(CENTER, CENTER, ring.r, 0, Math.max(2, (ring.percent / 100) * 360))} fill="none" stroke="rgb(var(--c-viz))" strokeWidth={2.5} strokeLinecap="round" />
            )}
            {ring.state === 'active' && ring.percent === null && (
              <path d={arcPath(CENTER, CENTER, ring.r, 0, 70)} fill="none" stroke="rgb(var(--c-viz))" strokeWidth={2.5} strokeLinecap="round" opacity={0.85}>
                <animateTransform attributeName="transform" type="rotate" from={`0 ${CENTER} ${CENTER}`} to={`360 ${CENTER} ${CENTER}`} dur="2.4s" repeatCount="indefinite" />
              </path>
            )}
            {ring.state === 'failed' && <circle cx={CENTER} cy={CENTER} r={ring.r} fill="none" stroke="rgb(var(--sev-critical))" strokeWidth={1.5} strokeDasharray="1 4" />}
            {ring.blips.map((b, bi) => {
              const [x, y] = polar(CENTER, CENTER, ring.r, b.angle);
              return <circle key={bi} cx={x} cy={y} r={3} fill={SEVERITY_HEX[b.severity]} stroke="rgb(var(--c-canvas))" strokeWidth={1} />;
            })}
          </g>
        ))}
        <text x={CENTER} y={CENTER - 4} textAnchor="middle" className="fill-ink font-display text-[22px] font-semibold">
          {overall ?? '—'}
          {overall !== null && <tspan className="text-[11px]">%</tspan>}
        </text>
        <text x={CENTER} y={CENTER + 14} textAnchor="middle" className="fill-ink-faint text-[9px] uppercase tracking-wider">
          {totalFindings} found
        </text>
      </svg>
      <ul className="min-w-[180px] flex-1 space-y-1.5">
        {rings.map((ring) => (
          <li key={ring.scanner} className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span
              className={cn(
                'h-2 w-2 shrink-0 rounded-full',
                ring.state === 'done' && 'bg-accent',
                ring.state === 'active' && 'animate-pulse2 bg-accent',
                ring.state === 'failed' && 'bg-bad',
                ring.state === 'cancelled' && 'bg-ink-faint',
                (ring.state === 'waiting' || ring.state === 'unavailable') && 'bg-line-strong',
              )}
              aria-hidden
            />
            <span className="w-16 shrink-0 text-ink-muted">{SCANNER_LABEL[ring.scanner] ?? ring.scanner}</span>
            <span className="font-mono text-2xs text-ink-faint tabular">
              {ring.state === 'unavailable' ? 'unavailable' : ring.state === 'waiting' ? 'not run' : ring.state === 'done' ? '100%' : ring.percent !== null ? `${ring.percent}%` : 'running'}
            </span>
            {ring.job && ring.job.findings_count > 0 && <span className="font-mono text-2xs text-ink-faint">· {ring.job.findings_count} findings</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── the large radar scope of the approved Scanning reference (09) ───── */


const SCOPE = 470;
const SC = SCOPE / 2;
const RING_R0 = 78;
const RING_STEP = 26;

/**
 * One concentric ring per engine, innermost first: solid green = done, cyan
 * arc = running up to the job's own reported percent, dashed = not run or
 * unavailable. Blips are the engines' real findings (severity colours), dots
 * on the outer band are the open ports reported, and the sweep line points at
 * the furthest reported progress - it is a readout, not a timer.
 */
export function RadarScope({ engines, ports, targets }: { engines: EngineModel[]; ports: number; targets: string[] }): JSX.Element {
  const rings = engines.map((e, i) => ({ e, r: RING_R0 + i * RING_STEP }));
  const lead = Math.max(0, ...engines.filter((e) => e.state === 'running' && e.percent !== null).map((e) => e.percent ?? 0));
  const outer = RING_R0 + engines.length * RING_STEP + 10;
  const [sx, sy] = polar(SC, SC, outer, lead * 3.6);
  return (
    <svg viewBox={`0 0 ${SCOPE} ${SCOPE}`} className="block h-auto w-full max-w-[420px]" role="img" aria-label="Scan radar: one ring per engine, blips are findings, dots are open ports">
      <defs>
        <radialGradient id="scope-bg">
          <stop offset="0" stopColor="rgb(var(--c-raised))" />
          <stop offset="1" stopColor="rgb(var(--c-panel))" stopOpacity={0.2} />
        </radialGradient>
        <filter id="scope-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <circle cx={SC} cy={SC} r={outer + 14} fill="url(#scope-bg)" stroke="rgb(var(--c-line) / 0.16)" />
      {/* port dots on the outer band */}
      {Array.from({ length: Math.min(ports, 90) }, (_, i) => {
        const [x, y] = polar(SC, SC, outer + 6, (i / Math.max(1, Math.min(ports, 90))) * 300 + 20);
        return <circle key={i} cx={x} cy={y} r={1.3} fill="rgb(var(--c-viz))" opacity={0.55} />;
      })}
      {rings.map(({ e, r }) => {
        const done = e.state === 'done';
        const running = e.state === 'running';
        const color = done ? 'rgb(var(--c-ok))' : 'rgb(var(--c-viz))';
        const end = done ? 359.9 : (e.percent ?? 0) * 3.6;
        const blips = e.findings.slice(0, 6);
        const [lx, ly] = polar(SC, SC, r, 0);
        return (
          <g key={e.scanner}>
            <circle cx={SC} cy={SC} r={r} fill="none" stroke="rgb(var(--c-line) / 0.14)" strokeWidth={done || running ? 7 : 1} strokeDasharray={done || running ? undefined : '3 5'} />
            {(done || (running && e.percent !== null)) && (
              <path d={arcPath(SC, SC, r, 0, Math.max(2, end))} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" filter="url(#scope-glow)" opacity={0.9} />
            )}
            {(done || running) && (
              <g>
                <rect x={lx - 2} y={ly - 7} width={e.label.length * 5.6 + 34} height={13} rx={6.5} fill="rgb(var(--c-panel))" stroke={color} strokeOpacity={0.6} />
                <text x={lx + 4} y={ly + 3} fontSize={8.5} fill="rgb(var(--c-ink))">
                  {e.label} {e.percent ?? 0}%
                </text>
              </g>
            )}
            {blips.map((f, k) => {
              const [bx, by] = polar(SC, SC, r, ((k + 1) / (blips.length + 1)) * Math.max(30, end) + 4);
              return <circle key={f.id} cx={bx} cy={by} r={4} fill={SEVERITY_HEX[f.severity]} stroke="rgb(var(--c-canvas))" strokeWidth={1} filter="url(#scope-glow)" />;
            })}
          </g>
        );
      })}
      {lead > 0 && <line x1={SC} y1={SC} x2={sx} y2={sy} stroke="rgb(var(--c-viz))" strokeOpacity={0.7} strokeWidth={1.2} />}
      <circle cx={SC} cy={SC} r={36} fill="none" stroke="rgb(var(--sev-medium))" strokeOpacity={0.4} strokeDasharray="2 4" />
      <circle cx={SC} cy={SC} r={18} fill="rgb(var(--c-panel))" stroke="rgb(var(--c-viz))" strokeWidth={1.4} />
      <text x={SC} y={SC + 3} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="rgb(var(--c-ink))">
        SCAN
      </text>
      {targets.slice(0, 2).map((t, i) => (
        <text key={t} x={i === 0 ? 60 : SCOPE - 60} y={14} textAnchor="middle" className="font-mono" fontSize={9.5} fill="rgb(var(--c-ink-muted))">
          {t}
        </text>
      ))}
    </svg>
  );
}
