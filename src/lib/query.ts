import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { onModeChange } from './api';

/* ────────────────────────────────────────────────────────────────────
 * A small shared query cache. Each entry is keyed by a string (usually the
 * API path) so every screen reading the same resource shares one request
 * and one result, and a mutation can refresh everything under a prefix.
 * ──────────────────────────────────────────────────────────────────── */

interface Entry<T = unknown> {
  data: T | undefined;
  error: unknown;
  loading: boolean;
  updatedAt: number;
  promise: Promise<void> | null;
  fetcher: () => Promise<T>;
}

const entries = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();

function notify(key: string): void {
  listeners.get(key)?.forEach((fn) => fn());
}

function load(key: string): Promise<void> {
  const entry = entries.get(key);
  if (!entry) return Promise.resolve();
  if (entry.promise) return entry.promise;
  const promise = entry
    .fetcher()
    .then((data) => {
      entries.set(key, { ...(entries.get(key) ?? entry), data, error: null, loading: false, updatedAt: Date.now(), promise: null });
    })
    .catch((error: unknown) => {
      entries.set(key, { ...(entries.get(key) ?? entry), error, loading: false, updatedAt: Date.now(), promise: null });
    })
    .finally(() => notify(key));
  entries.set(key, { ...entry, promise, loading: true });
  notify(key);
  return promise;
}

/** Refetch every cached query whose key starts with one of the prefixes. */
export function invalidate(...prefixes: string[]): Promise<void[]> {
  const keys = [...entries.keys()].filter((k) => prefixes.some((p) => k.startsWith(p)));
  return Promise.all(keys.filter((k) => listeners.get(k)?.size).map(load));
}

// Switching between live and demo data invalidates everything.
onModeChange(() => {
  for (const key of entries.keys()) void load(key);
});

export interface QueryResult<T> {
  data: T | undefined;
  error: unknown;
  /** True only while there is nothing to show yet. */
  loading: boolean;
  /** True during any request, including background refreshes. */
  fetching: boolean;
  /** When the data or error last arrived (ms since epoch); 0 before the first response. */
  updatedAt: number;
  refresh: () => Promise<void>;
}

const EMPTY: Entry = {
  data: undefined,
  error: null,
  loading: false,
  updatedAt: 0,
  promise: null,
  fetcher: () => Promise.resolve(undefined),
};

export function useQuery<T>(key: string | null, fetcher: () => Promise<T>, options: { poll?: number | false } = {}): QueryResult<T> {
  if (key && !entries.has(key)) entries.set(key, { ...EMPTY, fetcher } as Entry);
  if (key) (entries.get(key) as Entry<T>).fetcher = fetcher;

  const subscribe = useCallback(
    (fn: () => void) => {
      if (!key) return () => undefined;
      const set = listeners.get(key) ?? new Set();
      set.add(fn);
      listeners.set(key, set);
      return () => set.delete(fn);
    },
    [key],
  );
  const snapshot = useSyncExternalStore(subscribe, () => (key ? (entries.get(key) as Entry<T>) : (EMPTY as Entry<T>)));

  useEffect(() => {
    if (!key) return;
    const entry = entries.get(key);
    // Fresh enough results are reused across screens; stale ones refetch.
    if (entry && !entry.promise && Date.now() - entry.updatedAt > 2_000) void load(key);
  }, [key]);

  useEffect(() => {
    if (!key || !options.poll) return;
    const timer = window.setInterval(() => void load(key), options.poll);
    return () => window.clearInterval(timer);
  }, [key, options.poll]);

  const refresh = useCallback(() => (key ? load(key) : Promise.resolve()), [key]);

  return {
    data: snapshot.data,
    error: snapshot.data === undefined ? snapshot.error : null,
    loading: key !== null && snapshot.data === undefined && !snapshot.error,
    fetching: snapshot.loading,
    /** When the data or error last arrived (ms since epoch), 0 before the first response. */
    updatedAt: snapshot.updatedAt,
    refresh,
  };
}
