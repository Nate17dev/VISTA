/** Deterministic-ish relative timestamps so the demo dataset always looks fresh. */
const NOW = Date.now();

export const now = (): Date => new Date(NOW);

export const minutesAgo = (m: number): string => new Date(NOW - m * 60_000).toISOString();
export const hoursAgo = (h: number): string => new Date(NOW - h * 3_600_000).toISOString();
export const daysAgo = (d: number): string => new Date(NOW - d * 86_400_000).toISOString();
export const daysAhead = (d: number): string => new Date(NOW + d * 86_400_000).toISOString();
export const hoursAhead = (h: number): string => new Date(NOW + h * 3_600_000).toISOString();

/** Dates for trend charts, oldest first. */
export function dayRange(count: number): string[] {
  return Array.from({ length: count }, (_, i) => new Date(NOW - (count - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}
