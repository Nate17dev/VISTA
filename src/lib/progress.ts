import type { FixSeverity } from './types';

export const FIX_SEVERITIES: FixSeverity[] = ['critical', 'high', 'medium', 'low'];

type Change = { then: number; now: number } | null;
const diff = (c: NonNullable<Change>): number => Math.round((c.now - c.then) * 10) / 10;

export const changeText = (c: Change): string => (c === null ? '-' : diff(c) > 0 ? `+${diff(c)}` : String(diff(c)));

/** Under one point is not a trend; the backend's sentence uses the same rule. */
export const trendTone = (c: Change): 'ok' | 'bad' | 'none' => (c === null || Math.abs(diff(c)) < 1 ? 'none' : diff(c) > 0 ? 'ok' : 'bad');

export const daysText = (days: number | null): string =>
  days === null ? '-' : days < 1 ? 'under 1 day' : `${Math.round(days)} ${Math.round(days) === 1 ? 'day' : 'days'}`;
