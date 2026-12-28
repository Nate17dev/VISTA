import { isReal, prioritize, SEVERITY_ORDER } from './priority';
import { compare, groupFixes, type FixGroup } from './simulate';
import { portOf } from './surface';
import type { Finding, Severity } from './types';
import rulebook from '../../backend/app/analysis/attack_rules.json';

/* ────────────────────────────────────────────────────────────────────
 * Attack paths: findings that are worse together than apart.
 *
 * Fixed rules, shared with the backend's reports (backend/app/analysis), no AI and no guessing from titles. A rule names two weaknesses
 * that are known to combine and is matched on what the scanner recorded: CWE
 * numbers, Nuclei tags, and nmap, ZAP and testssl check IDs. A path needs a
 * different open finding for every step, on one host (and one port, where
 * the weaknesses must belong to the same site).
 *
 * A path is possible, not proven: VISTA never tries it. It never links two
 * hosts either, because it does not record which can reach each other.
 * ──────────────────────────────────────────────────────────────────── */

interface Condition {
  scanner?: string;
  /** The scanner's own check ID. */
  ref?: string[];
  cwe?: number[];
  /** One tag from each group (Nuclei only). */
  tags?: string[][];
  cve?: boolean;
  kev?: boolean;
  min_severity?: string;
}

interface Rule {
  id: string;
  outcome: string;
  why: string;
  /** The findings must be on one port (one site), or just on one host. */
  scope: string;
  steps: { label: string; signal: string }[];
}

export const RULES: Rule[] = rulebook.rules;
const SIGNALS: Record<string, Condition[]> = rulebook.signals;

const meets = (f: Finding, c: Condition): boolean =>
  (!c.scanner || f.scanner === c.scanner) &&
  (!c.ref || c.ref.includes(f.scanner_ref ?? '')) &&
  (!c.cwe || f.cwe_ids.some((id) => c.cwe!.includes(Number(/^CWE-(\d+)$/i.exec(id)?.[1])))) &&
  (!c.tags || (f.scanner === 'nuclei' && c.tags.every((group) => f.tags.some((t) => group.includes(t.toLowerCase()))))) &&
  (!c.cve || f.cve_ids.length > 0) &&
  (!c.kev || f.kev_matches.length > 0) &&
  (!c.min_severity || SEVERITY_ORDER[f.severity] <= SEVERITY_ORDER[c.min_severity as Severity]);

const shows = (f: Finding, signal: string): boolean => SIGNALS[signal].some((c) => meets(f, c));

export interface PathStep {
  label: string;
  /** Any one of these is enough, so all of them must go to close the step. */
  findings: Finding[];
  /** The fixes that close this step, or null when a finding in it has none. */
  fixes: FixGroup[] | null;
}

export interface AttackPath {
  id: string;
  rule: string;
  outcome: string;
  why: string;
  target: string;
  port: number | null;
  steps: PathStep[];
  /** The fewest fixes that break the path: every step is needed, so closing one is enough. */
  breakWith: FixGroup[] | null;
  /** The priority score of the most urgent finding on it. */
  priority: number;
  exploited: boolean;
}

export function findAttackPaths(findings: Finding[]): AttackPath[] {
  // Trivy checks a folder of source code, not a host someone can reach.
  // An accepted risk is still there for an attacker to use.
  const open = findings.filter((f) => isReal(f) && f.scanner !== 'trivy' && f.target);
  const fixOf = new Map<string, FixGroup>();
  for (const g of groupFixes(open, isReal)) if (g.available) for (const f of g.findings) fixOf.set(f.id, g);

  const byTarget = new Map<string, Finding[]>();
  for (const f of open) byTarget.set(f.target!, [...(byTarget.get(f.target!) ?? []), f]);

  const paths: AttackPath[] = [];
  for (const [target, list] of byTarget) {
    for (const rule of RULES) {
      const scopes: [number | null, Finding[]][] = rule.scope === 'host' ? [[null, list]] : [...new Set(list.map(portOf))].filter((p): p is number => p !== null).map((p) => [p, list.filter((f) => portOf(f) === p)]);
      for (const [port, candidates] of scopes) {
        const used = new Set<string>();
        const steps: PathStep[] = rule.steps.map(({ label, signal }) => {
          const matched = candidates.filter((f) => !used.has(f.id) && shows(f, signal));
          matched.forEach((f) => used.add(f.id));
          const fixes = matched.map((f) => fixOf.get(f.id));
          return { label, findings: matched, fixes: fixes.some((g) => !g) ? null : [...new Set(fixes as FixGroup[])] };
        });
        if (steps.some((s) => s.findings.length === 0)) continue;
        const involved = steps.flatMap((s) => s.findings);
        // A step nobody has accepted comes first: that is the one still to be fixed.
        const accepted = (s: PathStep): number => Number(s.findings.some((f) => f.decision));
        const options = [...steps].sort((a, b) => accepted(a) - accepted(b) || (a.fixes?.length ?? 0) - (b.fixes?.length ?? 0)).flatMap((s) => (s.fixes ? [s.fixes] : []));
        paths.push({
          id: `${rule.id}|${target}|${port ?? ''}`,
          rule: rule.id,
          outcome: rule.outcome,
          why: rule.why,
          target,
          port,
          steps,
          breakWith: options[0] ?? null,
          priority: Math.max(...involved.map((f) => prioritize(f).score)),
          exploited: involved.some((f) => f.kev_matches.length > 0),
        });
      }
    }
  }
  const order = new Map(RULES.map((r, i) => [r.id, i]));
  return paths.sort((a, b) => b.priority - a.priority || order.get(a.rule)! - order.get(b.rule)! || compare(a.id, b.id));
}

/** The one fix that breaks the most paths, when it breaks more than one. */
export function bestSingleFix(paths: AttackPath[]): { fix: FixGroup; breaks: number } | null {
  const breaks = new Map<string, { fix: FixGroup; breaks: number }>();
  for (const p of paths) {
    const alone = new Map(p.steps.filter((s) => s.fixes?.length === 1 && !s.findings.some((f) => f.decision)).map((s) => [s.fixes![0].id, s.fixes![0]]));
    for (const [id, fix] of alone) breaks.set(id, { fix, breaks: (breaks.get(id)?.breaks ?? 0) + 1 });
  }
  const best = [...breaks.values()].sort((a, b) => b.breaks - a.breaks || b.fix.priority - a.fix.priority)[0];
  return best && best.breaks > 1 ? best : null;
}

/** Opens the Fix Simulator with these fixes ticked. */
export const simulateLink = (fixes: FixGroup[]): string => `/fix-simulator?${new URLSearchParams(fixes.map((f) => ['fix', f.id])).toString()}`;
