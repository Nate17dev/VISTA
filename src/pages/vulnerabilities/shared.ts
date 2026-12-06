import { exposureScore } from '@/lib/exposure';
import { SENSITIVE_PORTS } from '@/lib/priority';
import type { Finding } from '@/lib/types';

/** The reachability signal VISTA actually has - never a claimed "internet-facing" flag. */
export function exposureLabel(f: Finding): string {
  if (f.url) return 'HTTP-reachable';
  if (f.port !== null && SENSITIVE_PORTS.has(f.port)) return 'Sensitive port';
  return 'Low signal';
}

export const isExposed = (f: Finding): boolean => exposureScore(f) >= 6;

const METRICS: { key: string; label: string; values: Record<string, string> }[] = [
  { key: 'AV', label: 'AV', values: { N: 'Network', A: 'Adjacent', L: 'Local', P: 'Physical' } },
  { key: 'AC', label: 'AC', values: { L: 'Low', H: 'High' } },
  { key: 'PR', label: 'PR', values: { N: 'None', L: 'Low', H: 'High' } },
  { key: 'UI', label: 'UI', values: { N: 'None', R: 'Required' } },
  { key: 'S', label: 'S', values: { U: 'Unchanged', C: 'Changed' } },
  { key: 'C', label: 'C', values: { N: 'None', L: 'Low', H: 'High' } },
  { key: 'I', label: 'I', values: { N: 'None', L: 'Low', H: 'High' } },
  { key: 'A', label: 'A', values: { N: 'None', L: 'Low', H: 'High' } },
];

/** CVSS v3.x base metrics read from the vector string; null when there is no v3 vector. */
export function vectorMetrics(vector: string | null): { label: string; value: string; severe: boolean }[] | null {
  if (!vector || !vector.startsWith('CVSS:3')) return null;
  const parts = new Map(vector.split('/').slice(1).map((p) => p.split(':') as [string, string]));
  return METRICS.map((m) => {
    const letter = parts.get(m.key) ?? '';
    const value = m.values[letter] ?? '—';
    // The worst value of each metric, as the reference highlights it.
    const severe = (m.key === 'AV' && letter === 'N') || (m.key === 'S' && letter === 'C') || (['C', 'I', 'A'].includes(m.key) && letter === 'H');
    return { label: m.label, value, severe };
  });
}
