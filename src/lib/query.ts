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
  /** Bumped by every fetch; only the newest fetch may write its result. */
  gen: number;
  fetcher: () => Promise<T>;
}

const entries = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();

function notify(key: string): void {
  listeners.get(key)?.forEach((fn) => fn());
}

/**
 * Fetches `key`. A routine load (mount, poll) shares a request already in
 * flight. A forced load (refresh, invalidate) always starts a new one: it
 * follows a change, and a request that began before the change may return
 * the old state. A response is written only if no newer fetch has started;
 * a superseded fetch settles when the newest one does.
 */
export function load(key: string, force = false): Promise<void> {
  const entry = entries.get(key);
  if (!entry) return Promise.resolve();
  if (entry.promise && !force) return entry.promise;
  const gen = entry.gen + 1;
  const settle = (patch: Partial<Entry>): Promise<void> | undefined => {
    const current = entries.get(key);
    if (!current) return undefined;
    if (current.gen !== gen) return current.promise ?? undefined; // superseded: wait for the newest
    entries.set(key, { ...current, ...patch, loading: false, updatedAt: Date.now(), promise: null });
    notify(key);
    return undefined;
  };
  const promise = entry
    .fetcher()
    .then(
      (data) => settle({ data, error: null }),
      (error: unknown) => settle({ error }),
    );
  entries.set(key, { ...entry, promise, gen, loading: true });
  notify(key);
  return promise;
}

/** Registers a query key with its fetcher (what `useQuery` does on render). */
export function register<T>(key: string, fetcher: () => Promise<T>): void {
  const entry = entries.get(key);
  if (entry) entry.fetcher = fetcher;
  else entries.set(key, { ...EMPTY, fetcher } as Entry);
}

/** Subscribes to a key's changes; `invalidate` refreshes only keys someone is watching. */
export function watch(key: string, fn: () => void): () => void {
  const set = listeners.get(key) ?? new Set();
  set.add(fn);
  listeners.set(key, set);
  return () => set.delete(fn);
}

/** The cached state of a key, for tests and diagnostics. */
export const peek = (key: string): Pick<Entry, 'data' | 'error' | 'loading'> | undefined => entries.get(key);

/** Refetch every cached query whose key starts with one of the prefixes. */
export function invalidate(...prefixes: string[]): Promise<void[]> {
  const keys = [...entries.keys()].filter((k) => prefixes.some((p) => k.startsWith(p)));
  return Promise.all(keys.filter((k) => listeners.get(k)?.size).map((k) => load(k, true)));
}

// Switching between live and demo data invalidates everything.
onModeChange(() => {
  for (const key of entries.keys()) void load(key, true);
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
  gen: 0,
  fetcher: () => Promise.resolve(undefined),
};

export function useQuery<T>(key: string | null, fetcher: () => Promise<T>, options: { poll?: number | false } = {}): QueryResult<T> {
  if (key) register(key, fetcher);

  const subscribe = useCallback(
    (fn: () => void) => {
      if (!key) return () => undefined;
      return watch(key, fn);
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

  const refresh = useCallback(() => (key ? load(key, true) : Promise.resolve()), [key]);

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
