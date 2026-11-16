import { useEffect, useRef, useState } from 'react';
import type { ApiEnvelope } from '@/types';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  demo: boolean;
  reload: () => void;
}

/**
 * Loads from a service function and tracks the three states every screen
 * needs: loading, loaded, failed. The envelope's `demo` flag rides along so
 * a screen can mark its own data honestly.
 */
export function useAsync<T>(loader: () => Promise<ApiEnvelope<T>>, deps: unknown[] = []): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [demo, setDemo] = useState(true);
  const [nonce, setNonce] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    loaderRef
      .current()
      .then((envelope) => {
        if (cancelled) return;
        setData(envelope.data);
        setDemo(envelope.meta.demo);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err : new Error(String(err)));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  return { data, loading, error, demo, reload: () => setNonce((n) => n + 1) };
}
