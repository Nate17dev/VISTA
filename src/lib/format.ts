import type { Decision, ScannerName, Severity } from './types';

export const cn = (...parts: Array<string | false | null | undefined>): string => parts.filter(Boolean).join(' ');

/** Most to least severe. 'unclassified' (no severity reported, e.g. Nikto) comes last. */
export const SEVERITIES: Severity[] = ['critical', 'high', 'medium', 'low', 'info', 'unclassified'];

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  info: 'Info',
  unclassified: 'Unclassified',
};

/** Hex values for charts (must match tailwind.config.cjs sev.*). */
export const SEVERITY_HEX: Record<Severity, string> = {
  critical: 'rgb(var(--sev-critical))',
  high: 'rgb(var(--sev-high))',
  medium: 'rgb(var(--sev-medium))',
  low: 'rgb(var(--sev-low))',
  info: 'rgb(var(--sev-info))',
  unclassified: 'rgb(var(--sev-unclassified))',
};

/**
 * A translucent version of a colour, for borders, fills and glows.
 * Takes a theme token (`rgb(var(--x))`) or a #rrggbb hex; anything else is
 * mixed with transparency so it still works.
 */
export function tint(color: string, alpha: number): string {
  const token = /^rgb\(var\((--[\w-]+)\)\)$/.exec(color);
  if (token) return `rgb(var(${token[1]}) / ${alpha})`;
  if (/^#[0-9a-f]{6}$/i.test(color)) return `${color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
  return `color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, transparent)`;
}

/** A darker (amount < 1) or lighter (amount > 1) version of any CSS colour. */
export function shade(color: string, amount: number): string {
  return amount < 1
    ? `color-mix(in srgb, ${color} ${Math.round(amount * 100)}%, black)`
    : `color-mix(in srgb, ${color} ${Math.round((2 - amount) * 100)}%, white)`;
}

export const ACCENT_HEX = 'rgb(var(--c-accent))';
export const AI_HEX = 'rgb(var(--c-ai))';

export const SCANNER_LABEL: Record<ScannerName, string> = {
  nmap: 'nmap',
  nuclei: 'Nuclei',
  nikto: 'Nikto',
  zap: 'OWASP ZAP',
  testssl: 'testssl.sh',
  trivy: 'Trivy',
};

/** 0 = most severe; follows SEVERITIES. */
export const severityRank = (s: Severity): number => {
  const i = SEVERITIES.indexOf(s);
  return i === -1 ? SEVERITIES.length : i;
};

export const emptyCounts = (): Record<Severity, number> => ({ critical: 0, high: 0, medium: 0, low: 0, info: 0, unclassified: 0 });

export function severityCounts<T extends { severity: Severity }>(items: T[]): Record<Severity, number> {
  const counts = emptyCounts();
  for (const item of items) counts[item.severity in counts ? item.severity : 'unclassified'] += 1;
  return counts;
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/** The last day an accepted risk holds; it ends at midnight after it. Null for a false alarm. */
export function lastDay(d: Pick<Decision, 'expires_at'>): string | null {
  return d.expires_at ? new Date(new Date(d.expires_at).getTime() - 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : null;
}

export function formatClock(iso: string | null | undefined): string {
  if (!iso) return '--:--:--';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--:--';
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
}

export function timeAgo(iso: string | null | undefined, now = Date.now()): string {
  if (!iso) return '—';
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '—';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 45) return 'just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 30) return `${d}d ago`;
  return formatDateTime(iso);
}

export function duration(startIso: string | null, endIso: string | null, now = Date.now()): string {
  if (!startIso) return '—';
  const start = new Date(startIso).getTime();
  const end = endIso ? new Date(endIso).getTime() : now;
  return seconds(Math.max(0, Math.round((end - start) / 1000)));
}

export function seconds(total: number): string {
  if (total < 60) return `${total}s`;
  const m = Math.floor(total / 60);
  if (m < 60) return `${m}m ${total % 60}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function bytes(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export const scoreTone = (score: number | null): 'ok' | 'warn' | 'bad' | 'none' =>
  score === null ? 'none' : score >= 80 ? 'ok' : score >= 50 ? 'warn' : 'bad';

export const plural = (n: number, word: string, many = `${word}s`): string => `${n} ${n === 1 ? word : many}`;
