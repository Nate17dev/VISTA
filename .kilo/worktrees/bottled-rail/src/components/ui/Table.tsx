import type { CSSProperties, ReactNode, ThHTMLAttributes, TdHTMLAttributes } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export function TableShell({ children, className }: { children: ReactNode; className?: string }): JSX.Element {
  return (
    <div className={cn('w-full overflow-x-auto', className)}>
      <table className="w-full border-collapse text-left text-[13px]">{children}</table>
    </div>
  );
}

export function Th({
  children,
  className,
  sortable,
  direction,
  onSort,
  align = 'left',
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement> & {
  sortable?: boolean;
  direction?: 'asc' | 'desc' | null;
  onSort?: () => void;
  align?: 'left' | 'right' | 'center';
}): JSX.Element {
  return (
    <th
      scope="col"
      className={cn(
        'sticky top-0 z-10 whitespace-nowrap border-b border-white/[0.07] bg-[rgb(9_15_27/0.82)] px-4 py-3 text-2xs font-semibold uppercase tracking-[0.12em] text-ink-faint backdrop-blur-xl',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className,
      )}
      {...rest}
    >
      {sortable ? (
        <button
          onClick={onSort}
          data-cursor="action"
          className={cn(
            'inline-flex items-center gap-1 transition-colors hover:text-ink-muted',
            align === 'right' && 'flex-row-reverse',
          )}
        >
          {children}
          {direction === 'asc' ? (
            <ArrowUp className="h-3 w-3 text-accent" />
          ) : direction === 'desc' ? (
            <ArrowDown className="h-3 w-3 text-accent" />
          ) : (
            <ChevronsUpDown className="h-3 w-3 opacity-40" />
          )}
        </button>
      ) : (
        children
      )}
    </th>
  );
}

export function Td({
  children,
  className,
  align = 'left',
  ...rest
}: TdHTMLAttributes<HTMLTableCellElement> & { align?: 'left' | 'right' | 'center' }): JSX.Element {
  return (
    <td
      className={cn(
        'border-b border-hairline/25 px-4 py-2.5 align-middle text-ink-muted',
        align === 'right' && 'text-right',
        align === 'center' && 'text-center',
        className,
      )}
      {...rest}
    >
      {children}
    </td>
  );
}

export function Tr({
  children,
  className,
  onClick,
  selected,
  accent,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  selected?: boolean;
  /** Colour for the leading-edge stripe, e.g. the row's severity. */
  accent?: string;
}): JSX.Element {
  return (
    <tr
      onClick={onClick}
      data-cursor={onClick ? 'target' : undefined}
      style={accent ? ({ '--row-sev': accent } as CSSProperties) : undefined}
      className={cn(
        'vista-row group transition-colors duration-150',
        onClick && 'cursor-pointer',
        selected && 'bg-accent/[0.07]',
        className,
      )}
    >
      {children}
    </tr>
  );
}
