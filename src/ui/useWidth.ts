import { useEffect, useRef, useState, type RefObject } from 'react';

/** The rendered width of an element, kept current with a ResizeObserver. */
export function useWidth<T extends HTMLElement>(): [RefObject<T>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/** Below this container width the floating 3D views switch to their compact layout. */
export const COMPACT_BELOW = 640;
