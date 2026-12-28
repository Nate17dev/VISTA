import { isOpen, isReal, prioritize, SEVERITY_ORDER, type Tier } from './priority';
import type { Finding, Scan, Severity } from './types';

/* ────────────────────────────────────────────────────────────────────
 * Fix simulator: what the numbers VISTA already shows would become if some
 * fixes were made. No new "risk" figure is invented: the result is the
 * security score, worked out by the backend's own rule, and the P1-P4 counts.
 *
 * Reports use the same rules (backend/app/analysis/fixes.py); tests/shared holds
 * the cases both must agree on.
 *
 * It assumes each fix removes the findings it is for and adds none, so it is
 * a plan, not a result: only a re-scan shows whether a fix worked.
 * ──────────────────────────────────────────────────────────────────── */

/** Same values as SEVERITY_WEIGHT in backend/app/scanning/jobs.py (a test compares them). */
export const SCORE_WEIGHT: Record<Severity, number> = { critical: 40, high: 25, medium: 10, low: 4, info: 1, unclassified: 1 };

export const TIERS: Tier[] = ['P1', 'P2', 'P3', 'P4'];

/** One thing to do on one target, with every finding it would clear. */
export interface FixGroup {
  id: string;
  target: string;
  title: string;
  /** What to do, from the scanner or VISTA's rules; null when neither says. */
  action: string | null;
  findings: Finding[];
  tier: Tier;
  /** The highest priority score among its findings. */
  priority: number;
  severity: Severity;
  exploited: boolean;
  /** False when the scanner says no fixed version exists yet. */
  available: boolean;
  /** Security-score points this fix takes away from its target's deductions. */
  points: number;
}

export interface Outcome {
  /** Per target; a target with no completed scanner has no score. */
  scores: { target: string; before: number; after: number }[];
  before: Record<Tier, number>;
  after: Record<Tier, number>;
  open: number;
  cleared: number;
}

/** Plain code order, so the backend's reports sort ties the same way. */
export const compare = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

const targetOf = (f: Finding): string => f.target ?? f.host ?? 'unknown target';

const PACKAGE = /^(\S+) .+? in (.+?) is affected by /;
/** The backend's wording for a setup file (scanning/project_files.py). */
const SETTING = /^Unsafe setting in (.+?) \((?:lines?|whole) [^)]*\): /;
/** The setup file an unsafe setting is in: one edit of that file fixes them all. */
const setupFile = (f: Finding): string | null => (f.scanner === 'trivy' ? (SETTING.exec(f.description ?? '')?.[1] ?? null) : null);
/** Trivy's wording (backend scanning/trivy.py) when no release fixes a flaw. */
const unfixable = (f: Finding): boolean => f.scanner === 'trivy' && /^No fixed version/.test(f.remediation ?? '');

/** Findings that go away together. Trivy: one upgrade of one package in one
 * file, but not the flaws no release fixes yet: upgrading leaves those. Others: findings several scanners confirmed (same CVEs and port), or
 * the same check failing in several places on one target. */
function fixKey(f: Finding): string {
  const target = targetOf(f);
  const file = setupFile(f);
  if (file) return `${target}|settings|${file}`;
  if (f.scanner === 'trivy') {
    const m = PACKAGE.exec(f.description);
    if (m) return `${target}|package|${m[1]}|${m[2]}${unfixable(f) ? '|no fix yet' : ''}`;
  }
  if (f.sources.length > 1 && f.cve_ids.length && f.port !== null) return `${target}|issue|${issueKey(f)}`;
  const check = f.template_id ? `${f.template_id}|${f.matcher_name ?? ''}` : f.title;
  // The same header missing on two pages is one change; the same service on two ports is two.
  return `${target}|check|${f.scanner ?? ''}|${check}|${f.port ?? ''}`;
}

const issueKey = (f: Finding): string => `${f.port}|${[...f.cve_ids].map((c) => c.toUpperCase()).sort().join(',')}`;

/** The backend's rule: 100 minus a weight per issue, where an issue several
 * scanners confirmed, or the settings of one setup file, count once, at the
 * highest severity. Not cut off at 0. */
function deductions(findings: Finding[]): number {
  const confirmed = new Map<string, number>();
  let sum = 0;
  for (const f of findings) {
    const weight = SCORE_WEIGHT[f.severity] ?? 1;
    const file = setupFile(f);
    const key = f.sources.length > 1 && f.cve_ids.length && f.port !== null ? issueKey(f) : file ? `settings|${targetOf(f)}|${file}` : null;
    if (key) {
      confirmed.set(key, Math.max(confirmed.get(key) ?? 0, weight));
    } else sum += weight;
  }
  for (const w of confirmed.values()) sum += w;
  return sum;
}

const scoreOf = (findings: Finding[]): number => Math.max(0, Math.round((100 - deductions(findings)) * 10) / 10);

/** Open findings as fixes, most urgent first. Informational findings are left
 * out: they are observations, with nothing to fix. */
export function groupFixes(findings: Finding[], include: (f: Finding) => boolean = isOpen): FixGroup[] {
  const groups = new Map<string, Finding[]>();
  for (const f of findings) {
    if (!include(f) || f.severity === 'info') continue;
    const key = fixKey(f);
    const members = groups.get(key);
    if (members) members.push(f);
    else groups.set(key, [f]);
  }
  return [...groups.entries()]
    .map(([id, members]): FixGroup => {
      const ranked = members.map((f) => ({ f, p: prioritize(f) })).sort((a, b) => b.p.score - a.p.score || SEVERITY_ORDER[a.f.severity] - SEVERITY_ORDER[b.f.severity]);
      const lead = ranked[0];
      const dependency = lead.f.scanner === 'trivy' ? PACKAGE.exec(lead.f.description) : null;
      const file = setupFile(lead.f);
      const advice = [...new Set((file ? ranked.map((r) => r.f) : members).map((f) => f.remediation).filter((r): r is string => Boolean(r)))];
      return {
        id,
        target: targetOf(lead.f),
        title: file && members.length > 1 ? `Fix ${members.length} settings in ${file}` : dependency ? `${unfixable(lead.f) ? 'No fix yet for' : 'Update'} ${dependency[1]} in ${dependency[2]}` : lead.f.title,
        action: advice.length ? advice.slice(0, 2).join(' ') + (file && advice.length > 2 ? ` ${advice.length - 2} more in this file.` : '') : null,
        findings: ranked.map((r) => r.f),
        tier: lead.p.tier,
        priority: lead.p.score,
        severity: members.reduce<Severity>((s, f) => (SEVERITY_ORDER[f.severity] < SEVERITY_ORDER[s] ? f.severity : s), lead.f.severity),
        exploited: members.some((f) => f.kev_matches.length > 0),
        available: !members.every(unfixable),
        points: deductions(members),
      };
    })
    .sort((a, b) => b.priority - a.priority || b.points - a.points || b.findings.length - a.findings.length || compare(a.id, b.id));
}

/** The shortest list that leaves nothing at `tier` or above: every fix that
 * holds such a finding is needed, because no two fixes clear the same one.
 * Findings with no fix yet stay out, so some may remain. */
export const fixesToClear = (fixes: FixGroup[], tier: Tier): FixGroup[] => fixes.filter((f) => f.available && TIERS.indexOf(f.tier) <= TIERS.indexOf(tier));

/** What would be left, accepted risks included: they are still there. */
export function remaining(findings: Finding[], chosen: FixGroup[]): Finding[] {
  const gone = new Set(chosen.flatMap((g) => g.findings.map((f) => f.id)));
  return findings.filter((f) => isReal(f) && !gone.has(f.id));
}

export function simulate(findings: Finding[], scans: Scan[], chosen: FixGroup[]): Outcome {
  const real = findings.filter(isReal);
  const left = remaining(findings, chosen);
  const open = real.filter(isOpen);
  const openLeft = left.filter(isOpen);
  // Like the backend, only scanners that completed count toward the score.
  const completed = new Set(scans.flatMap((s) => (s.jobs ?? []).filter((j) => j.status === 'completed').map((j) => j.id)));
  const counts = (f: Finding): boolean => f.job_id === null || completed.has(f.job_id);
  const tiers = (list: Finding[]): Record<Tier, number> => {
    const n: Record<Tier, number> = { P1: 0, P2: 0, P3: 0, P4: 0 };
    for (const f of list) if (f.severity !== 'info') n[prioritize(f).tier] += 1;
    return n;
  };
  const targets = [...new Set(real.filter(counts).map(targetOf))];
  return {
    scores: targets
      .map((target) => {
        const on = (f: Finding): boolean => counts(f) && targetOf(f) === target;
        return { target, before: scoreOf(real.filter(on)), after: scoreOf(left.filter(on)) };
      })
      .sort((a, b) => a.before - b.before || compare(a.target, b.target)),
    before: tiers(open),
    after: tiers(openLeft),
    open: open.filter((f) => f.severity !== 'info').length,
    cleared: open.length - openLeft.length,
  };
}
