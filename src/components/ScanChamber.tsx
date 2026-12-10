import { SCANNER_LABEL, SEVERITY_HEX, severityRank } from '@/lib/format';
import { jobPercent, jobState, SCANNER_ORDER } from '@/lib/pipeline';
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
  return SCANNER_ORDER.map((scanner) => {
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
  running: 'rgb(var(--c-accent))',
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
const L = 520; // lanes start
const R = 1150; // lanes end, at the target plates
const LANE_Y0 = 70;
const LANE_GAP = 56;

function lanePoint(i: number, t: number): { x: number; y: number; th: number } {
  const yL = LANE_Y0 + i * LANE_GAP;
  const yR = 250 + i * 16;
  return { x: L + (R - L) * t, y: yL + (yR - yL) * t, th: 16 + (7 - 16) * t };
}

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
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Scan chamber: one lane per engine, beams at reported progress, pillars for findings">
      <defs>
        <linearGradient id="beam-run" x1="0" x2="1">
          <stop offset="0" stopColor="rgb(var(--c-accent))" stopOpacity="0.15" />
          <stop offset="1" stopColor="rgb(var(--c-accent))" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="beam-done" x1="0" x2="1">
          <stop offset="0" stopColor="rgb(var(--c-ok))" stopOpacity="0.15" />
          <stop offset="1" stopColor="rgb(var(--c-ok))" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="orch-glow">
          <stop offset="0" stopColor="rgb(var(--c-ai))" stopOpacity="0.35" />
          <stop offset="1" stopColor="rgb(var(--c-ai))" stopOpacity="0" />
        </radialGradient>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* perspective floor lines */}
      {Array.from({ length: 9 }, (_, k) => (
        <line key={k} x1={L - 40} y1={LANE_Y0 - 30 + k * 44} x2={R + 120} y2={240 + k * 22} stroke="rgb(var(--c-line) / 0.05)" />
      ))}

      {/* orchestrator */}
      <circle cx={95} cy={150} r={70} fill="url(#orch-glow)" />
      <ellipse cx={95} cy={150} rx={52} ry={20} fill="none" stroke="rgb(var(--c-ai))" strokeOpacity="0.55" strokeWidth={1.4} />
      <ellipse cx={95} cy={150} rx={36} ry={13} fill="none" stroke="rgb(var(--c-ai))" strokeOpacity="0.4" />
      <circle cx={95} cy={150} r={15} fill="rgb(var(--c-panel))" stroke="rgb(var(--c-ai))" strokeWidth={1.4} />
      <text x={95} y={155} textAnchor="middle" fill="rgb(var(--c-ai-soft))" fontSize={13} fontWeight={600}>
        V
      </text>
      <text x={95} y={205} textAnchor="middle" fill="rgb(var(--c-ink-muted))" fontSize={12}>
        VISTA orchestrator
      </text>

      {engines.map((e, i) => {
        const start = lanePoint(i, 0);
        const end = lanePoint(i, 1);
        const active = e.state !== 'not_run' && e.state !== 'unavailable';
        const lane = `${start.x},${start.y} ${end.x},${end.y} ${end.x},${end.y + end.th} ${start.x},${start.y + start.th}`;
        const p = e.percent === null ? null : e.percent / 100;
        const beamEnd = p !== null ? lanePoint(i, Math.max(0.004, p)) : null;
        const beam = beamEnd ? `${start.x},${start.y} ${beamEnd.x},${beamEnd.y} ${beamEnd.x},${beamEnd.y + beamEnd.th} ${start.x},${start.y + start.th}` : null;
        const pillars = [...e.findings].sort(byReported);
        return (
          <g key={e.scanner}>
            <text x={L - 90} y={start.y + 6} fill={active ? 'rgb(var(--c-ink))' : 'rgb(var(--c-ink-faint))'} fontSize={13} fontWeight={600} textAnchor="end">
              {e.label}
            </text>
            <text x={L - 90} y={start.y + 21} fill={ENGINE_TONE[e.state]} fontSize={10.5} fontFamily="ui-monospace, monospace" textAnchor="end">
              {engineStatusText(e)}
            </text>
            {!active && <circle cx={L - 60} cy={start.y + 9} r={7} fill="none" stroke="rgb(var(--c-ink-faint))" strokeDasharray="2 2" />}
            <polygon points={lane} fill={active ? 'rgb(var(--c-line) / 0.06)' : 'none'} stroke={active ? 'rgb(var(--c-line) / 0.12)' : 'rgb(var(--c-line) / 0.1)'} strokeDasharray={active ? undefined : '4 4'} />
            {beam && <polygon points={beam} fill={e.state === 'done' ? 'url(#beam-done)' : 'url(#beam-run)'} />}
            {e.state === 'running' && beamEnd && (
              <g filter="url(#glow)">
                <ellipse cx={beamEnd.x} cy={beamEnd.y + beamEnd.th / 2 + 8} rx={26} ry={7} fill="none" stroke="rgb(var(--c-accent))" strokeOpacity="0.5" />
                <circle cx={beamEnd.x} cy={beamEnd.y + beamEnd.th / 2} r={5} fill="rgb(var(--c-ink))" />
              </g>
            )}
            {e.state === 'running' && p === null && (
              <rect x={start.x} y={start.y + 2} width={(R - L) * 0.18} height={start.th - 4} fill="rgb(var(--c-accent))" opacity={0.5}>
                <animate attributeName="x" from={start.x} to={end.x - (R - L) * 0.18} dur="2.2s" repeatCount="indefinite" />
              </rect>
            )}
            {pillars.map((f, k) => {
              const t = ((k + 1) / (pillars.length + 1)) * (p ?? 1);
              const base = lanePoint(i, t);
              const h = f.severity === 'critical' ? 62 : f.severity === 'high' ? 48 : f.severity === 'medium' ? 36 : 26;
              const color = SEVERITY_HEX[f.severity];
              const top = base.y - h;
              const labelled = f.severity === 'critical' || f.severity === 'high';
              return (
                <g key={f.id}>
                  <title>
                    {f.title} · {f.severity}
                  </title>
                  <line x1={base.x} y1={base.y + base.th / 2} x2={base.x} y2={top} stroke={color} strokeWidth={1.5} />
                  <ellipse cx={base.x} cy={base.y + base.th / 2} rx={9} ry={3} fill="none" stroke={color} strokeOpacity="0.6" />
                  <polygon points={`${base.x},${top - 8} ${base.x + 6},${top} ${base.x},${top + 8} ${base.x - 6},${top}`} fill={color} filter="url(#glow)" />
                  {labelled && (
                    <g>
                      <rect x={base.x - 4} y={top - 34} width={findingTag(f).length * 6.4 + 16} height={18} rx={3} fill="rgb(var(--c-panel))" stroke={color} strokeOpacity="0.7" />
                      <text x={base.x + 4} y={top - 21} fill="rgb(var(--c-ink))" fontSize={10.5} fontFamily="ui-monospace, monospace">
                        {findingTag(f)}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* target plates */}
      {targets.slice(0, 3).map((t, k) => {
        const worst = worstSeverity(t.findings);
        const color = worst ? SEVERITY_HEX[worst] : 'rgb(var(--c-accent))';
        const x = 1150 + k * 60;
        const y = 90 + k * 150;
        const focused = t.scan.id === focusId;
        const crit = t.findings.filter((f) => f.severity === 'critical').length;
        const high = t.findings.filter((f) => f.severity === 'high').length;
        const tag = `${t.findings.length} finding${t.findings.length === 1 ? '' : 's'}${crit ? ` · ${crit} critical` : high ? ` · ${high} high` : ''}`;
        return (
          <g key={t.scan.id} className="cursor-pointer" onClick={() => onFocus(t.scan.id)}>
            <title>{t.scan.requested_target}</title>
            <polygon points={`${x},${y + 30} ${x + 60},${y} ${x + 60},${y + 80} ${x},${y + 110}`} fill={color} fillOpacity={0.06} stroke={color} strokeWidth={focused ? 2 : 1.3} filter={focused ? 'url(#glow)' : undefined} />
            <text x={x + 30} y={y - 14} textAnchor="middle" fill="rgb(var(--c-ink))" fontSize={13} fontWeight={600}>
              {t.scan.target.length > 18 ? `${t.scan.target.slice(0, 17)}…` : t.scan.target}
            </text>
            <rect x={x - 40} y={y + 120} width={tag.length * 6.4 + 18} height={20} rx={4} fill="rgb(var(--c-panel))" stroke={color} strokeOpacity="0.8" />
            <text x={x - 31} y={y + 134} fill={color} fontSize={10.5}>
              {tag}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
