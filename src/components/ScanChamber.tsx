import { useReducedMotion } from 'framer-motion';
import { SCANNER_LABEL, SEVERITY_HEX, severityRank } from '@/lib/format';
import { jobPercent, jobState, enginesFor } from '@/lib/pipeline';
import type { Finding, Scan, ScanJob, ScannerInfo, ScannerName, Severity } from '@/lib/types';

/* ────────────────────────────────────────────────────────────────────
 * The Scan Chamber: one lane per engine. A beam's head sits at the job's
 * own reported percent (never elapsed time); pillars are the job's real
 * findings, spread along the completed part of the beam in the order the
 * scanner reported them. Plates on the right are the active targets.
 * ──────────────────────────────────────────────────────────────────── */

export type EngineState = 'done' | 'running' | 'queued' | 'failed' | 'cancelled' | 'not_run' | 'unavailable';

export interface EngineModel {
  /** A scan engine, or one of the file-scanning tools VISTA reports on (YARA, ClamAV). */
  scanner: ScannerName | 'yara' | 'clamav';
  label: string;
  job: ScanJob | null;
  state: EngineState;
  /** Real percent; null while a running scanner reports none. */
  percent: number | null;
  findings: Finding[];
  version: string | null;
  /** Replaces the status line, e.g. "not installed" from the tool's own health check. */
  note?: string;
}

export function engineModels(scan: Scan | null, findings: Finding[], scanners?: ScannerInfo[]): EngineModel[] {
  return enginesFor(scan?.jobs).map((scanner) => {
    const job = scan?.jobs?.find((j) => j.scanner === scanner) ?? null;
    const info = scanners?.find((s) => s.name === scanner);
    const own = job ? findings.filter((f) => f.job_id === job.id) : [];
    let state: EngineState;
    if (!job) state = info && !info.available ? 'unavailable' : 'not_run';
    else {
      const s = jobState(job.status);
      state = s === 'done' ? 'done' : s === 'active' ? 'running' : s === 'waiting' ? 'queued' : s === 'cancelled' ? 'cancelled' : 'failed';
    }
    const percent = !job ? null : state === 'done' ? 100 : jobPercent(job);
    return { scanner, label: SCANNER_LABEL[scanner], job, state, percent, findings: own, version: job?.scanner_version ?? info?.version ?? null };
  });
}

export const ENGINE_TONE: Record<EngineState, string> = {
  done: 'rgb(var(--c-ok))',
  running: 'rgb(var(--c-viz))',
  queued: 'rgb(var(--c-ink-faint))',
  failed: 'rgb(var(--sev-critical))',
  cancelled: 'rgb(var(--c-warn))',
  not_run: 'rgb(var(--c-line-solid))',
  unavailable: 'rgb(var(--c-line-solid))',
};

export function engineStatusText(e: EngineModel): string {
  if (e.note) return e.note;
  if (e.state === 'unavailable') return 'unavailable';
  if (e.state === 'not_run') return 'not run';
  if (e.state === 'queued') return 'queued';
  if (e.state === 'failed') return 'failed';
  if (e.state === 'cancelled') return 'cancelled';
  return e.percent !== null ? `${e.percent}%` : 'running';
}

const byReported = (a: Finding, b: Finding): number => (a.detected_at ?? '').localeCompare(b.detected_at ?? '');

/** A short tag for a finding: CVE, else template, else title. */
export function findingTag(f: Finding): string {
  const id = f.cve_ids[0] ?? f.template_id ?? f.title;
  return id.length > 26 ? `${id.slice(0, 25)}…` : id;
}

export function worstSeverity(findings: Finding[]): Severity | null {
  return findings.reduce<Severity | null>((w, f) => (w === null || severityRank(f.severity) < severityRank(w) ? f.severity : w), null);
}

// geometry (viewBox units)
const W = 1300;
const H = 430;
const ORCH = { x: 110, y: 215 };
const L = 410; // lanes start
const R = 1030; // lanes end
const LANE_Y0 = 62;
const LANE_GAP = 60;
const TRACK = 10; // lane thickness
const CARD = { x: 1085, w: 200, h: 70, y0: 70, gap: 100 };

const laneY = (i: number): number => LANE_Y0 + i * LANE_GAP;
const laneX = (t: number): number => L + (R - L) * t;

export interface ChamberTarget {
  scan: Scan;
  findings: Finding[];
}

export function ScanChamber({
  engines,
  targets,
  focusId,
  onFocus,
}: {
  engines: EngineModel[];
  targets: ChamberTarget[];
  focusId: string | null;
  onFocus: (scanId: string) => void;
}): JSX.Element {
  const reduced = useReducedMotion();
  const shown = targets.slice(0, 3);
  const focusIndex = Math.max(0, shown.findIndex((t) => t.scan.id === focusId));
  const focusY = CARD.y0 + focusIndex * CARD.gap + CARD.h / 2;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Scan chamber: one lane per engine, beams at reported progress, pillars for findings">
      <defs>
        <linearGradient id="beam-run" x1="0" x2="1">
          <stop offset="0" stopColor="rgb(var(--c-viz))" stopOpacity="0.12" />
          <stop offset="1" stopColor="rgb(var(--c-viz))" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="beam-done" x1="0" x2="1">
          <stop offset="0" stopColor="rgb(var(--c-ok))" stopOpacity="0.15" />
          <stop offset="1" stopColor="rgb(var(--c-ok))" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="beam-shine" x1="0" x2="1">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.55" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="orch-glow">
          <stop offset="0" stopColor="rgb(var(--c-viz-2))" stopOpacity="0.28" />
          <stop offset="1" stopColor="rgb(var(--c-viz-2))" stopOpacity="0" />
        </radialGradient>
        <filter id="sc-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="sc-shadow" x="-20%" y="-40%" width="140%" height="200%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="rgb(var(--shadow))" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* orchestrator: a disc with two slowly turning orbits */}
      <circle cx={ORCH.x} cy={ORCH.y} r={80} fill="url(#orch-glow)" />
      <g className={reduced ? undefined : 'spin-slow'}>
        <circle cx={ORCH.x} cy={ORCH.y} r={46} fill="none" stroke="rgb(var(--c-viz-2))" strokeOpacity="0.45" strokeWidth={1.5} strokeDasharray="3 7" strokeLinecap="round" />
      </g>
      <g className={reduced ? undefined : 'spin-slow-reverse'}>
        <circle cx={ORCH.x} cy={ORCH.y} r={34} fill="none" stroke="rgb(var(--c-viz-2))" strokeOpacity="0.3" strokeWidth={1} strokeDasharray="22 10" />
      </g>
      <circle cx={ORCH.x} cy={ORCH.y} r={22} fill="rgb(var(--c-panel))" stroke="rgb(var(--c-viz-2))" strokeWidth={1.6} filter="url(#sc-shadow)" />
      <text x={ORCH.x} y={ORCH.y + 5} textAnchor="middle" fill="rgb(var(--c-viz-2))" fontSize={15} fontWeight={700}>
        V
      </text>
      <text x={ORCH.x} y={ORCH.y + 82} textAnchor="middle" fill="rgb(var(--c-ink-muted))" fontSize={12.5}>
        VISTA orchestrator
      </text>

      {engines.map((e, i) => {
        const y = laneY(i);
        const active = e.state !== 'not_run' && e.state !== 'unavailable';
        const running = e.state === 'running';
        const p = e.percent === null ? null : e.percent / 100;
        const headX = p !== null ? laneX(Math.max(0.01, p)) : null;
        const tone = ENGINE_TONE[e.state];
        const pillars = [...e.findings].sort(byReported);
        // one label per lane: its worst critical/high finding (the rest show on hover)
        const worstPin = pillars.filter((f) => f.severity === 'critical' || f.severity === 'high').sort((a, b) => severityRank(a.severity) - severityRank(b.severity))[0];
        const pinX = pillars.map((_, k) => laneX(((k + 1) / (pillars.length + 1)) * (p ?? 1)));
        // connector from the orchestrator to the lane, and from the lane to the focused target
        const cIn = `M ${ORCH.x + 24} ${ORCH.y} C ${ORCH.x + 140} ${ORCH.y}, ${L - 200} ${y}, ${L - 128} ${y}`;
        const cOut = `M ${R + 10} ${y} C ${R + 40} ${y}, ${CARD.x - 40} ${focusY}, ${CARD.x - 4} ${focusY}`;
        return (
          <g key={e.scanner}>
            <path d={cIn} fill="none" stroke={active ? tone : 'rgb(var(--c-line) / 0.12)'} strokeOpacity={active ? 0.35 : 1} strokeWidth={1.2} strokeDasharray={active ? undefined : '3 5'} />
            {running && !reduced && <path d={cIn} fill="none" stroke={tone} strokeWidth={2} strokeLinecap="round" strokeDasharray="1 18" className="animate-flow" />}
            {active && shown.length > 0 && <path d={cOut} fill="none" stroke={tone} strokeOpacity={0.22} strokeWidth={1.2} />}

            <text x={L - 30} y={y - 2} fill={active ? 'rgb(var(--c-ink))' : 'rgb(var(--c-ink-faint))'} fontSize={13.5} fontWeight={600} textAnchor="end">
              {e.label}
            </text>
            <text x={L - 30} y={y + 14} fill={tone} fontSize={11} textAnchor="end" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {engineStatusText(e)}
            </text>

            {/* the lane: a rounded track */}
            <rect x={L} y={y - TRACK / 2} width={R - L} height={TRACK} rx={TRACK / 2} fill={active ? 'rgb(var(--c-ink) / 0.06)' : 'none'} stroke={active ? 'none' : 'rgb(var(--c-line) / 0.14)'} strokeDasharray={active ? undefined : '4 5'} />

            {/* the beam: reported progress, with a sheen travelling along it while running */}
            {headX !== null && (
              <g>
                <rect x={L} y={y - TRACK / 2} width={headX - L} height={TRACK} rx={TRACK / 2} fill={e.state === 'done' ? 'url(#beam-done)' : 'url(#beam-run)'} className="bar-grow" />
                {running && !reduced && (
                  <rect x={L} y={y - TRACK / 2} width={120} height={TRACK} rx={TRACK / 2} fill="url(#beam-shine)" opacity={0.7}>
                    <animate attributeName="x" from={L - 120} to={headX} dur="2.4s" repeatCount="indefinite" />
                  </rect>
                )}
              </g>
            )}
            {running && headX !== null && (
              <g>
                {!reduced && (
                  <circle cx={headX} cy={y} r={8} fill="none" stroke={tone} strokeWidth={1.5}>
                    <animate attributeName="r" values="7;18" dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.7;0" dur="1.6s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle cx={headX} cy={y} r={7} fill="rgb(var(--c-panel))" stroke={tone} strokeWidth={3} filter="url(#sc-glow)" />
              </g>
            )}
            {running && p === null && !reduced && (
              <rect x={L} y={y - TRACK / 2} width={(R - L) * 0.16} height={TRACK} rx={TRACK / 2} fill={tone} opacity={0.6}>
                <animate attributeName="x" from={L} to={R - (R - L) * 0.16} dur="2.2s" repeatCount="indefinite" />
              </rect>
            )}

            {/* pillars: one pin per finding, height by severity */}
            {pillars.map((f, k) => {
              const t = ((k + 1) / (pillars.length + 1)) * (p ?? 1);
              const x = laneX(t);
              const h = f.severity === 'critical' ? 26 : f.severity === 'high' ? 21 : f.severity === 'medium' ? 16 : 12;
              const color = SEVERITY_HEX[f.severity];
              const top = y - TRACK / 2 - h;
              const labelled = f === worstPin;
              const tag = findingTag(f);
              const tw = tag.length * 6.1 + 18;
              // the chip goes right of its pin head, or left when another pin is in the way
              const clearRight = !pinX.some((o, j) => j !== k && o > x && o < x + 14 + tw);
              const chipX = clearRight ? x + 12 : x - 12 - tw;
              return (
                <g key={f.id} className="svg-pop" style={{ animationDelay: `${0.3 + k * 0.08}s` }}>
                  <title>
                    {f.title} · {f.severity}
                  </title>
                  <line x1={x} y1={y - TRACK / 2} x2={x} y2={top} stroke={color} strokeWidth={2} strokeLinecap="round" />
                  <circle cx={x} cy={top} r={8} fill={color} fillOpacity={0.18} />
                  <circle cx={x} cy={top} r={4.5} fill={color} />
                  {labelled && (
                    <g>
                      <rect x={chipX} y={top - 11} width={tw} height={22} rx={11} fill="rgb(var(--c-panel))" stroke={color} strokeOpacity={0.5} filter="url(#sc-shadow)" />
                      <text x={chipX + tw / 2} y={top + 4} textAnchor="middle" fill="rgb(var(--c-ink))" fontSize={11} fontWeight={500}>
                        {tag}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* targets: rounded cards, the worst severity as a left edge */}
      {shown.map((t, k) => {
        const worst = worstSeverity(t.findings);
        const color = worst ? SEVERITY_HEX[worst] : 'rgb(var(--c-viz))';
        const y = CARD.y0 + k * CARD.gap;
        const focused = t.scan.id === focusId;
        const crit = t.findings.filter((f) => f.severity === 'critical').length;
        const high = t.findings.filter((f) => f.severity === 'high').length;
        const tag = `${t.findings.length} finding${t.findings.length === 1 ? '' : 's'}${crit ? ` · ${crit} critical` : high ? ` · ${high} high` : ''}`;
        const name = t.scan.target.length > 18 ? `${t.scan.target.slice(0, 17)}…` : t.scan.target;
        return (
          <g key={t.scan.id} className="cursor-pointer" onClick={() => onFocus(t.scan.id)}>
            <title>{t.scan.requested_target}</title>
            <rect x={CARD.x} y={y} width={CARD.w} height={CARD.h} rx={16} fill="rgb(var(--c-panel))" stroke={focused ? color : 'rgb(var(--c-line) / 0.14)'} strokeWidth={focused ? 1.8 : 1} filter="url(#sc-shadow)" />
            <rect x={CARD.x + 10} y={y + 14} width={4} height={CARD.h - 28} rx={2} fill={color} />
            <text x={CARD.x + 26} y={y + 30} fill="rgb(var(--c-ink))" fontSize={14} fontWeight={600}>
              {name}
            </text>
            <text x={CARD.x + 26} y={y + 50} fill={color} fontSize={11.5}>
              {tag}
            </text>
            {focused && !reduced && <circle cx={CARD.x + CARD.w - 18} cy={y + 18} r={4} fill={color} className="live-dot" />}
          </g>
        );
      })}
    </svg>
  );
}
