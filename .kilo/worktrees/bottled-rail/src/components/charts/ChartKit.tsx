import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export const CHART_SURFACE = '#0a0f19';
export const AXIS_INK = '#5d6e8c';
export const GRID_INK = 'rgba(56, 78, 110, 0.22)';

/** Shared tooltip shell — one surface, one type scale, everywhere. */
export function ChartTooltip({
  title,
  rows,
  footer,
}: {
  title: ReactNode;
  rows: { label: string; value: ReactNode; color?: string }[];
  footer?: ReactNode;
}): JSX.Element {
  return (
    <div className="pointer-events-none min-w-[168px] rounded-md border border-hairline/70 bg-surface-3/95 px-3 py-2 shadow-lift backdrop-blur">
      <p className="mb-1.5 text-[11px] font-medium text-ink">{title}</p>
      <div className="space-y-1">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 text-[11px]">
            <span className="flex items-center gap-1.5 text-ink-muted">
              {row.color ? <span className="h-2 w-2 rounded-[2px]" style={{ background: row.color }} /> : null}
              {row.label}
            </span>
            <span className="mono text-ink">{row.value}</span>
          </div>
        ))}
      </div>
      {footer ? <p className="mt-1.5 border-t border-hairline/50 pt-1.5 text-[10px] text-ink-faint">{footer}</p> : null}
    </div>
  );
}

/** Legend row. Identity is never carried by colour alone. */
export function ChartLegend({
  items,
  className,
}: {
  items: { label: string; color: string; value?: ReactNode }[];
  className?: string;
}): JSX.Element {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5', className)}>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5 text-[11px] text-ink-muted">
          <span className="h-2 w-2 rounded-[2px]" style={{ background: item.color }} />
          {item.label}
          {item.value !== undefined ? <span className="mono text-ink-faint">{item.value}</span> : null}
        </span>
      ))}
    </div>
  );
}
