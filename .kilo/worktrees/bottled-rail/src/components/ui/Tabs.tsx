import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface TabItem<T extends string> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  count?: number;
}

export function Tabs<T extends string>({
  value,
  onChange,
  items,
  className,
  variant = 'underline',
}: {
  value: T;
  onChange: (next: T) => void;
  items: TabItem<T>[];
  className?: string;
  variant?: 'underline' | 'pill';
}): JSX.Element {
  if (variant === 'pill') {
    return (
      <div className={cn('flex flex-wrap gap-1', className)} role="tablist">
        {items.map((item) => {
          const active = item.value === value;
          return (
            <button
              key={item.value}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.value)}
              data-cursor="action"
              className={cn(
                'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150',
                active
                  ? 'bg-accent/12 text-accent ring-1 ring-inset ring-accent/25'
                  : 'text-ink-faint hover:bg-white/[0.05] hover:text-ink-muted',
              )}
            >
              {item.icon}
              {item.label}
              {typeof item.count === 'number' ? (
                <span className={cn('mono rounded px-1 text-[10px]', active ? 'bg-accent/15' : 'bg-white/[0.06]')}>
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn('flex gap-6 border-b border-hairline/45 overflow-x-auto scrollbar-none', className)} role="tablist">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            data-cursor="action"
            className={cn(
              'relative -mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-0.5 pb-2.5 pt-1 text-[13px] font-medium transition-colors duration-150',
              active ? 'border-accent text-ink' : 'border-transparent text-ink-faint hover:text-ink-muted',
            )}
          >
            {item.icon}
            {item.label}
            {typeof item.count === 'number' ? (
              <span
                className={cn(
                  'mono rounded px-1.5 py-px text-[10px]',
                  active ? 'bg-accent/15 text-accent' : 'bg-white/[0.06] text-ink-faint',
                )}
              >
                {item.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
