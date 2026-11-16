import type { Finding, FindingStatus, Severity } from '@/types';
import { MOCK_FINDINGS } from './mock/findings';
import { ENDPOINTS, resolve } from './http';

let findings: Finding[] = [...MOCK_FINDINGS];

export interface FindingQuery {
  severities?: Severity[];
  statuses?: FindingStatus[];
  assetIds?: string[];
  sources?: string[];
  search?: string;
  minCvss?: number;
}

function matches(f: Finding, q: FindingQuery): boolean {
  if (q.severities?.length && !q.severities.includes(f.severity)) return false;
  if (q.statuses?.length && !q.statuses.includes(f.status)) return false;
  if (q.assetIds?.length && !q.assetIds.includes(f.assetId)) return false;
  if (q.sources?.length && !q.sources.includes(f.source)) return false;
  if (typeof q.minCvss === 'number' && f.cvss < q.minCvss) return false;
  if (q.search) {
    const needle = q.search.toLowerCase();
    const haystack = [f.title, f.reference, f.cve ?? '', f.cwe ?? '', f.assetName, f.assetHost, f.location, ...f.tags]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  return true;
}

export const list = (query: FindingQuery = {}) =>
  resolve(ENDPOINTS.vulnerabilities.list, () => findings.filter((f) => matches(f, query)));

export const get = (id: string) => resolve(ENDPOINTS.vulnerabilities.detail(id), () => findings.find((f) => f.id === id) ?? null);

export const setStatus = (id: string, status: FindingStatus) =>
  resolve(ENDPOINTS.vulnerabilities.status(id), () => {
    findings = findings.map((f) => (f.id === id ? { ...f, status, updatedAt: new Date().toISOString() } : f));
    return findings.find((f) => f.id === id) ?? null;
  });

export const severityCounts = (items: Finding[]): Record<Severity, number> =>
  items.reduce((acc, f) => ({ ...acc, [f.severity]: acc[f.severity] + 1 }), {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    info: 0,
  } as Record<Severity, number>);

export const snapshot = (): Finding[] => findings;
