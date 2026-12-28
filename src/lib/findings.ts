import { prioritize, SEVERITY_ORDER, type Priority } from './priority';
import type { Finding, ScannerName, Severity, VerifyStatus } from './types';

/* Filtering and sorting for the vulnerability register. Pure functions so the
 * table, the counts and the tests all agree. */

export type FindingState = 'open' | 'verifying' | 'fixed' | 'still_detected' | 'verify_failed' | 'accepted' | 'false_alarm';

export const STATE_OF: Record<VerifyStatus, FindingState> = {
  UNVERIFIED: 'open',
  VERIFYING: 'verifying',
  FIXED: 'fixed',
  STILL_DETECTED: 'still_detected',
  VERIFY_FAILED: 'verify_failed',
};

/** A person's decision says more than the last re-test, unless that found it fixed. */
export const stateOf = (f: Finding): FindingState => (f.decision && f.verify_status !== 'FIXED' ? f.decision.kind : STATE_OF[f.verify_status] ?? 'open');
const isDecided = (f: Finding): boolean => ['accepted', 'false_alarm'].includes(stateOf(f));

export const STATE_LABEL: Record<FindingState, string> = {
  open: 'Open',
  verifying: 'Verifying',
  fixed: 'Verified fixed',
  still_detected: 'Still detected',
  verify_failed: 'Verify failed',
  accepted: 'Accepted risk',
  false_alarm: 'False alarm',
};

export type SortKey = 'priority' | 'severity' | 'cvss' | 'detected' | 'title' | 'target';

export interface FindingFilter {
  query: string;
  severities: Set<Severity>;
  scanners: Set<ScannerName>;
  targets: Set<string>;
  states: Set<FindingState>;
}

export const emptyFilter = (): FindingFilter => ({ query: '', severities: new Set(), scanners: new Set(), targets: new Set(), states: new Set() });

export interface Row {
  finding: Finding;
  priority: Priority;
}

/** Every field an operator might search by. */
function haystack(f: Finding): string {
  return [f.title, f.target, f.host, f.url, f.service, f.port?.toString(), f.template_id, f.scanner_ref, ...f.cve_ids, ...f.cwe_ids, ...f.sources]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export function matches(f: Finding, filter: FindingFilter): boolean {
  if (filter.severities.size && !filter.severities.has(f.severity)) return false;
  const scanner = (f.scanner ?? f.sources[0]) as ScannerName | undefined;
  if (filter.scanners.size && !(scanner && filter.scanners.has(scanner))) return false;
  if (filter.targets.size && !filter.targets.has(f.target ?? '')) return false;
  // Accepted risks and false alarms show only when asked for.
  if (filter.states.size ? !filter.states.has(stateOf(f)) : isDecided(f)) return false;
  const q = filter.query.trim().toLowerCase();
  if (q) return q.split(/\s+/).every((term) => haystack(f).includes(term));
  return true;
}

const cvssOf = (f: Finding): number | null => f.cvss_score ?? f.ai_cvss_score;

/** Ascending comparison for one key. */
function compare(a: Row, b: Row, key: SortKey): number {
  switch (key) {
    case 'priority':
      return a.priority.score - b.priority.score;
    case 'severity':
      // ascending = least severe first
      return SEVERITY_ORDER[b.finding.severity] - SEVERITY_ORDER[a.finding.severity];
    case 'cvss':
      return (cvssOf(a.finding) ?? 0) - (cvssOf(b.finding) ?? 0);
    case 'detected':
      return (a.finding.detected_at ?? '').localeCompare(b.finding.detected_at ?? '');
    case 'title':
      return a.finding.title.localeCompare(b.finding.title);
    case 'target':
      return (a.finding.target ?? '').localeCompare(b.finding.target ?? '');
  }
}

export function sortRows(rows: Row[], key: SortKey, dir: 'asc' | 'desc'): Row[] {
  const sign = dir === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (key === 'cvss') {
      // Unscored findings sort last in either direction: "no score" is not "score 0".
      const x = cvssOf(a.finding) === null;
      const y = cvssOf(b.finding) === null;
      if (x !== y) return x ? 1 : -1;
    }
    const primary = compare(a, b, key) * sign;
    if (primary !== 0) return primary;
    // stable tie-break: priority, then most recent
    return b.priority.score - a.priority.score || (b.finding.detected_at ?? '').localeCompare(a.finding.detected_at ?? '');
  });
}

export function toRows(findings: Finding[]): Row[] {
  return findings.map((finding) => ({ finding, priority: prioritize(finding) }));
}

export function facetCounts(findings: Finding[]): {
  severities: Map<Severity, number>;
  scanners: Map<string, number>;
  targets: Map<string, number>;
  states: Map<FindingState, number>;
} {
  const inc = <K>(m: Map<K, number>, k: K): void => {
    m.set(k, (m.get(k) ?? 0) + 1);
  };
  const out = { severities: new Map<Severity, number>(), scanners: new Map<string, number>(), targets: new Map<string, number>(), states: new Map<FindingState, number>() };
  for (const f of findings) {
    inc(out.states, stateOf(f));
    if (isDecided(f)) continue; // left out of the list, so out of its counts
    inc(out.severities, f.severity);
    inc(out.scanners, f.scanner ?? f.sources[0] ?? 'unknown');
    inc(out.targets, f.target ?? 'unknown');
  }
  return out;
}
