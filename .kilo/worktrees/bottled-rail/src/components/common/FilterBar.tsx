import type { ReactNode } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/utils/cn';

export function FilterBar({
  search,
  onSearch,
  placeholder = 'Search…',
  children,
  right,
  activeCount,
  onClear,
  className,
}: {
  search: string;
  onSearch: (value: string) => void;
  placeholder?: string;
  children?: ReactNode;
  right?: ReactNode;
  activeCount?: number;
  onClear?: () => void;
  className?: string;
}): JSX.Element {
  return (
    <div className={cn('flex flex-wrap items-center gap-2 border-b border-hairline/40 px-4 py-2.5', className)}>
      <div className="relative min-w-[180px] flex-1 md:max-w-[300px]">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-dim" />
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={placeholder}
          data-cursor="text"
          className="h-8 w-full rounded-md border border-hairline/60 bg-canvas-deep/60 pl-8 pr-7 text-[12px] text-ink placeholder:text-ink-dim focus:border-accent/50 focus:outline-none focus:ring-1 focus:ring-accent/20"
        />
        {search ? (
          <button
            onClick={() => onSearch('')}
            aria-label="Clear search"
            data-cursor="action"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-dim hover:text-ink"
          >
            <X className="h-3 w-3" />
          </button>
        ) : null}
      </div>

      {children}

      {activeCount && activeCount > 0 ? (
        <button
          onClick={onClear}
          data-cursor="action"
          className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/[0.08] px-2 py-1 text-[11px] text-accent transition-colors hover:bg-accent/[0.14]"
        >
          <SlidersHorizontal className="h-3 w-3" />
          {activeCount} filter{activeCount === 1 ? '' : 's'}
          <X className="h-3 w-3" />
        </button>
      ) : null}

      {right ? <div className="ml-auto flex items-center gap-2">{right}</div> : null}
    </div>
  );
}

export function FilterSelect<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  label: string;
}): JSX.Element {
  return (
    <label className="inline-flex items-center gap-1.5">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        data-cursor="action"
        className={cn(
          'h-8 rounded-md border bg-canvas-deep/60 px-2 text-[12px] transition-colors focus:border-accent/50 focus:outline-none',
          value === 'all' ? 'border-hairline/60 text-ink-muted' : 'border-accent/35 text-accent',
        )}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-surface-2 text-ink">
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
