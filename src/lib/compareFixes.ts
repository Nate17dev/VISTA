import { findAttackPaths, type AttackPath } from './attackPaths';
import { remaining, simulate, TIERS, type FixGroup } from './simulate';
import type { Finding, Scan } from './types';

/* What the Fix Simulator says about single fixes: which one broke a path, and
 * which to switch on next. Like the simulator, it assumes each fix works. */

export interface PathChange {
  path: AttackPath;
  broken: boolean;
  /** The switched-on fixes that closed one of its steps. */
  by: FixGroup[];
}

export function pathChanges(findings: Finding[], chosen: FixGroup[]): PathChange[] {
  const left = new Set(findAttackPaths(remaining(findings, chosen)).map((p) => p.id));
  const gone = new Set(chosen.flatMap((g) => g.findings.map((f) => f.id)));
  return findAttackPaths(findings).map((path) => {
    const broken = !left.has(path.id);
    const closed = new Set(path.steps.filter((s) => s.findings.every((f) => gone.has(f.id))).flatMap((s) => s.findings.map((f) => f.id)));
    return { path, broken, by: broken ? chosen.filter((g) => g.findings.some((f) => closed.has(f.id))) : [] };
  });
}

export interface NextFix {
  fix: FixGroup;
  /** Attack paths it would break on top of the fixes already on. */
  breaks: number;
  /** Its target's security score now and with it, or null when the target has none. */
  score: { before: number; after: number } | null;
}

/** Enough to compare; beyond this the list is already sorted by urgency. */
const CANDIDATES = 20;

/** The fix to switch on next. Only the most urgent priority still off is
 * considered, so a small gain never outranks a P1. Within it: most attack
 * paths broken, then most score gained, then the list's own order. */
export function bestNext(findings: Finding[], scans: Scan[], fixes: FixGroup[], chosen: FixGroup[]): NextFix | null {
  const on = new Set(chosen.map((f) => f.id));
  const off = fixes.filter((f) => f.available && !on.has(f.id));
  const tier = TIERS.find((t) => off.some((f) => f.tier === t));
  if (!tier) return null;
  const now = findAttackPaths(remaining(findings, chosen)).length;
  const scores = new Map(simulate(findings, scans, chosen).scores.map((s) => [s.target, s.after]));
  const options = off
    .filter((f) => f.tier === tier)
    .slice(0, CANDIDATES)
    .map((fix): NextFix => {
      const plan = [...chosen, fix];
      const before = scores.get(fix.target);
      const after = simulate(findings, scans, plan).scores.find((s) => s.target === fix.target)?.after;
      return { fix, breaks: now - findAttackPaths(remaining(findings, plan)).length, score: before === undefined || after === undefined ? null : { before, after } };
    });
  const gain = (n: NextFix): number => (n.score ? n.score.after - n.score.before : 0);
  return options.sort((a, b) => b.breaks - a.breaks || gain(b) - gain(a))[0];
}
