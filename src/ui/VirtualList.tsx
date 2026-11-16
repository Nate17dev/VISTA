import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Renders only the rows in view (plus a margin) of a fixed-row-height list,
 * so a register of thousands of findings stays smooth without a dependency.
 */
export function VirtualList<T>({
  items,
  rowHeight,
  height,
  render,
  overscan = 8,
  label,
  getKey,
}: {
  items: T[];
  rowHeight: number;
  /** CSS height of the scroll area, e.g. 'calc(100vh - 320px)'. */
  height: string;
  render: (item: T, index: number) => ReactNode;
  overscan?: number;
  label: string;
  getKey: (item: T) => string;
}): JSX.Element {
  const box = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewport, setViewport] = useState(600);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = (): void => setViewport(el.clientHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // A new result set starts at the top.
  useEffect(() => {
    if (box.current) box.current.scrollTop = 0;
    setScrollTop(0);
  }, [items]);

  const first = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const last = Math.min(items.length, Math.ceil((scrollTop + viewport) / rowHeight) + overscan);

  return (
    <div
      ref={box}
      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
      className="relative overflow-y-auto"
      style={{ height }}
      role="list"
      aria-label={label}
      aria-rowcount={items.length}
    >
      <div style={{ height: items.length * rowHeight, position: 'relative' }}>
        {items.slice(first, last).map((item, i) => (
          <div key={getKey(item)} role="listitem" style={{ position: 'absolute', top: (first + i) * rowHeight, left: 0, right: 0, height: rowHeight }}>
            {render(item, first + i)}
          </div>
        ))}
      </div>
    </div>
  );
}
