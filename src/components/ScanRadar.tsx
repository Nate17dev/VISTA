import { useMemo } from 'react';
import { SCANNER_LABEL, SEVERITY_HEX, cn } from '@/lib/format';
import { jobPercent, jobState, SCANNER_ORDER } from '@/lib/pipeline';
import type { Finding, ScanJob, ScannerInfo, Severity } from '@/lib/types';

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
  scanner: (typeof SCANNER_ORDER)[number];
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
    return SCANNER_ORDER.map((name, i) => {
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
            {ring.state === 'done' && <circle cx={CENTER} cy={CENTER} r={ring.r} fill="none" stroke="var(--accent,#f0682a)" className="text-accent" strokeWidth={2} />}
            {ring.state === 'active' && ring.percent !== null && (
              <path d={arcPath(CENTER, CENTER, ring.r, 0, Math.max(2, (ring.percent / 100) * 360))} fill="none" stroke="#f0682a" strokeWidth={2.5} strokeLinecap="round" />
            )}
            {ring.state === 'active' && ring.percent === null && (
              <path d={arcPath(CENTER, CENTER, ring.r, 0, 70)} fill="none" stroke="#f0682a" strokeWidth={2.5} strokeLinecap="round" opacity={0.85}>
                <animateTransform attributeName="transform" type="rotate" from={`0 ${CENTER} ${CENTER}`} to={`360 ${CENTER} ${CENTER}`} dur="2.4s" repeatCount="indefinite" />
              </path>
            )}
            {ring.state === 'failed' && <circle cx={CENTER} cy={CENTER} r={ring.r} fill="none" stroke="#ff5c5c" strokeWidth={1.5} strokeDasharray="1 4" />}
            {ring.blips.map((b, bi) => {
              const [x, y] = polar(CENTER, CENTER, ring.r, b.angle);
              return <circle key={bi} cx={x} cy={y} r={3} fill={SEVERITY_HEX[b.severity]} stroke="#09090a" strokeWidth={1} />;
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
      <ul className="min-w-0 flex-1 space-y-1.5">
        {rings.map((ring) => (
          <li key={ring.scanner} className="flex items-center gap-2 text-xs">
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
            <span className="w-16 text-ink-muted">{SCANNER_LABEL[ring.scanner] ?? ring.scanner}</span>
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
