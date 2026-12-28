import type { Environment, Finding, Scan, Severity } from './types';

/* ────────────────────────────────────────────────────────────────────
 * Remediation priority.
 *
 * CVSS says how severe a weakness is in general; priority says how urgently
 * *this* instance should be fixed. It starts from the CVSS base score (or a
 * severity-band midpoint when the finding is unscored, and says so) and is
 * adjusted by where the host lives and what VISTA already knows about it.
 * Every adjustment is returned as a factor so the UI can show its working.
 * ──────────────────────────────────────────────────────────────────── */

export type Tier = 'P1' | 'P2' | 'P3' | 'P4';

export interface Factor {
  label: string;
  /** Additive change to the score, or null for purely informative factors. */
  delta: number | null;
}

export interface Priority {
  score: number;
  tier: Tier;
  base: number;
  baseSource: 'scanner' | 'ai' | 'severity';
  factors: Factor[];
}

/** Midpoints of the CVSS v3 qualitative bands, used only when unscored.
 * An unclassified finding (the scanner reported no severity, e.g. Nikto) has
 * no band to borrow, so it starts at the Low midpoint and says so - it is
 * not assumed to be harmless, nor promoted on a guess. */
export const SEVERITY_BASE: Record<Severity, number> = {
  critical: 9.5,
  high: 7.9,
  medium: 5.5,
  low: 2.0,
  info: 0,
  unclassified: 2.0,
};

const ENVIRONMENT_DELTA: Record<Environment, number> = { production: 1.0, staging: 0, lab: -1.0 };

/** Exploit-likelihood evidence. A CVE on CISA's KEV catalog is confirmed as
 * exploited in the wild; an EPSS score is FIRST's modelled probability of
 * exploitation in the next 30 days. Both only re-weight a finding a scanner
 * already reported - they never create or remove one. */
export const KEV_DELTA = 1.5;
export const EPSS_HIGH = 0.5;
export const EPSS_ELEVATED = 0.1;
const EPSS_HIGH_DELTA = 1.0;
const EPSS_ELEVATED_DELTA = 0.5;

export function epssPercent(p: number): string {
  const pct = p * 100;
  if (pct >= 99.9) return '>99.9%';
  return pct >= 10 ? `${Math.floor(pct)}%` : pct >= 1 ? `${pct.toFixed(1)}%` : pct >= 0.01 ? `${pct.toFixed(2)}%` : '<0.01%';
}

/** Where a score sits among all scored CVEs, never rounded up to 100%. */
export function epssRank(percentile: number): string {
  if (percentile >= 0.999) return 'among the top 0.1% of scored CVEs';
  return `higher than ${Math.floor(percentile * 100)}% of scored CVEs`;
}

/** Remote-access and data services that are high-value when exposed. */
export const SENSITIVE_PORTS = new Set([21, 22, 23, 445, 1433, 1521, 2375, 3306, 3389, 5432, 5900, 6379, 9200, 11211, 27017]);

/** Still a weakness: not fixed, and not a false alarm. This is what the score
 * and attack paths count. Same rules as backend/app/analysis/fixes.py. */
export const isReal = (f: Finding): boolean => f.verify_status !== 'FIXED' && f.decision?.kind !== 'false_alarm';
/** Still something to do. An accepted risk is real, but off the to-do lists. */
export const isOpen = (f: Finding): boolean => isReal(f) && !f.decision;

const round1 = (n: number): number => Math.round(n * 10) / 10;
const clamp = (n: number): number => Math.min(10, Math.max(0, n));

export function tierFor(score: number): Tier {
  if (score >= 9) return 'P1';
  if (score >= 7) return 'P2';
  if (score >= 4) return 'P3';
  return 'P4';
}

export function prioritize(f: Finding): Priority {
  // The scanner's CVSS wins; an AI proposal is used only when the scanner gave none.
  const scannerScore = typeof f.cvss_score === 'number' ? f.cvss_score : null;
  const aiScore = scannerScore === null && typeof f.ai_cvss_score === 'number' ? f.ai_cvss_score : null;
  const severity: Severity = f.severity in SEVERITY_BASE ? f.severity : 'unclassified';
  const base = scannerScore ?? aiScore ?? SEVERITY_BASE[severity];
  const baseSource: Priority['baseSource'] =
    scannerScore !== null ? (f.cvss_source === 'ai' ? 'ai' : 'scanner') : aiScore !== null ? 'ai' : 'severity';
  const factors: Factor[] = [];

  if (baseSource === 'severity') {
    factors.push({
      label: severity === 'unclassified' ? 'Unscored and unclassified - Low band midpoint' : `Unscored - ${severity} severity band midpoint`,
      delta: null,
    });
  }
  if (baseSource === 'ai') factors.push({ label: 'CVSS proposed by AI analysis', delta: null });

  if (f.verify_status === 'FIXED') {
    return { score: 0, tier: 'P4', base, baseSource, factors: [...factors, { label: 'Verified fixed by re-scan', delta: -base }] };
  }

  if (f.decision?.kind === 'false_alarm') {
    return { score: 0, tier: 'P4', base, baseSource, factors: [...factors, { label: 'Marked as a false alarm', delta: -base }] };
  }

  let score = base;
  const add = (label: string, delta: number): void => {
    score += delta;
    factors.push({ label, delta });
  };

  if (f.environment) {
    const delta = ENVIRONMENT_DELTA[f.environment];
    if (delta !== 0) add(`${f.environment[0].toUpperCase()}${f.environment.slice(1)} environment`, delta);
  } else {
    factors.push({ label: 'Environment unknown', delta: null });
  }
  if (f.port !== null && SENSITIVE_PORTS.has(f.port)) add(`Sensitive service exposed (port ${f.port})`, 0.5);
  if (f.verify_status === 'STILL_DETECTED') add('Still detected after a remediation attempt', 0.5);
  if (f.sources.length > 1) add(`Confirmed by ${f.sources.length} scanners`, 0.3);

  if (f.kev_matches?.length) add("On CISA's Known Exploited Vulnerabilities catalog", KEV_DELTA);
  if (f.epss) {
    const label = `EPSS ${epssPercent(f.epss.epss)} chance of exploitation in 30 days (${f.epss.cve_id})`;
    if (f.epss.epss >= EPSS_HIGH) add(label, EPSS_HIGH_DELTA);
    else if (f.epss.epss >= EPSS_ELEVATED) add(label, EPSS_ELEVATED_DELTA);
    else factors.push({ label, delta: null });
  }

  // An informational observation never outranks a real weakness.
  if (f.severity === 'info') score = Math.min(score, 1);

  const final = round1(clamp(score));
  return { score: final, tier: tierFor(final), base, baseSource, factors };
}

export interface Ranked {
  finding: Finding;
  priority: Priority;
}

export const SEVERITY_ORDER: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3, unclassified: 4, info: 5 };

export function rank(findings: Finding[]): Ranked[] {
  return findings
    .map((finding) => ({ finding, priority: prioritize(finding) }))
    .sort(
      (a, b) =>
        b.priority.score - a.priority.score ||
        SEVERITY_ORDER[a.finding.severity] - SEVERITY_ORDER[b.finding.severity] ||
        (b.finding.detected_at ?? '').localeCompare(a.finding.detected_at ?? ''),
    );
}

/**
 * The backend stores findings per scan, so re-scanning a host repeats every
 * issue still present. A target's current state is its latest completed
 * scan: only those findings count toward open risk.
 */
export function currentFindings(findings: Finding[], scans: Scan[]): Finding[] {
  // Per target: the latest completed scan. A partial scan (a selected scanner
  // failed) is used only when the target has no completed scan - otherwise a
  // failed scanner would make its earlier findings silently disappear.
  const latest = new Map<string, Scan>();
  const rank = (s: Scan): number => (s.status === 'completed' ? 2 : s.status === 'partial' ? 1 : 0);
  for (const s of scans) {
    if (rank(s) === 0) continue;
    const seen = latest.get(s.target);
    if (!seen || rank(s) > rank(seen) || (rank(s) === rank(seen) && (s.started_at ?? '') > (seen.started_at ?? ''))) {
      latest.set(s.target, s);
    }
  }
  const ids = new Set([...latest.values()].map((s) => s.id));
  return findings.filter((f) => ids.has(f.scan_id));
}
