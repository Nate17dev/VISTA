import type { AIConfig, AIEngineId, Analysis } from './types';

/* ────────────────────────────────────────────────────────────────────
 * Two AI opinions on one finding: the chosen online provider's and the
 * model's on this computer. They run side by side; with no network the
 * local one stands alone. Neither is merged into the other - where they
 * differ, a person decides.
 * ──────────────────────────────────────────────────────────────────── */

export interface EngineInfo {
  id: AIEngineId;
  label: string;
  model: string | null;
  onThisMachine: boolean;
}

/** The engines an analysis runs on now. One "main" engine until the configuration says otherwise. */
export function enginesOf(config: AIConfig | null | undefined): EngineInfo[] {
  if (config?.engines?.length) return config.engines.map((e) => ({ id: e.id, label: e.label, model: e.model, onThisMachine: e.on_this_machine }));
  return [{ id: 'main', label: 'AI', model: config?.settings.model ?? null, onThisMachine: false }];
}

export const opinionsOf = (a: Analysis | null | undefined): Analysis[] => (a ? a.opinions ?? [a] : []);

/** What to show first: the operator's pick, else the online answer - unless it just failed and the local one is there. */
export function shownOpinion(opinions: Analysis[], picked: AIEngineId | null, mainFailed: boolean): Analysis | null {
  const by = (id: AIEngineId): Analysis | undefined => opinions.find((o) => (o.engine ?? 'main') === id);
  return (picked && by(picked)) || (mainFailed && by('local')) || by('main') || opinions[0] || null;
}

export interface Difference {
  what: string;
  main: string;
  local: string;
}

const band = (score: number): string => (score >= 9 ? 'critical' : score >= 7 ? 'high' : score >= 4 ? 'medium' : score > 0 ? 'low' : 'none');

/** Where two opinions differ on the points that change a decision. Wording is not compared. */
export function differences(main: Analysis, local: Analysis): Difference[] {
  const out: Difference[] = [];
  const [m, l] = [main.analysis, local.analysis];
  if (m.likelihood !== l.likelihood) out.push({ what: 'likelihood', main: m.likelihood, local: l.likelihood });
  // Scores in the same severity band are not a disagreement worth raising.
  if (m.cvss_score !== null && l.cvss_score !== null && band(m.cvss_score) !== band(l.cvss_score)) {
    out.push({ what: 'CVSS', main: m.cvss_score.toFixed(1), local: l.cvss_score.toFixed(1) });
  }
  return out;
}
