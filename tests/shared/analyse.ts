/* The answers the app gives for a shared case, in the form the backend test
 * (backend/tests/test_analysis.py) compares with its own. */
import { findAttackPaths } from '../../src/lib/attackPaths';
import { fixesToClear, groupFixes, remaining, simulate } from '../../src/lib/simulate';
import type { Finding, Scan } from '../../src/lib/types';

export const analyse = (findings: Finding[]): unknown => {
  const fixes = groupFixes(findings);
  const score = (chosen: typeof fixes): number | null => simulate(findings, [] as Scan[], chosen).scores[0]?.after ?? null;
  return {
    fixes: fixes.map((g) => ({ id: g.id, title: g.title, action: g.action, tier: g.tier, priority: g.priority, severity: g.severity, exploited: g.exploited, available: g.available, points: g.points, findings: g.findings.map((f) => f.id) })),
    paths: findAttackPaths(findings).map((p) => ({
      id: p.id, port: p.port, priority: p.priority, exploited: p.exploited,
      steps: p.steps.map((s) => ({ label: s.label, findings: s.findings.map((f) => f.id), fixes: s.fixes?.map((g) => g.id) ?? null })),
      break_with: p.breakWith?.map((g) => g.id) ?? null,
    })),
    score: score([]),
    score_after_urgent: score(fixesToClear(fixes, 'P2')),
    paths_after_urgent: findAttackPaths(remaining(findings, fixesToClear(fixes, 'P2'))).length,
  };
};
