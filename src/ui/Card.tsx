import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/format';

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>): JSX.Element {
  return (
    <div className={cn('card', className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  icon,
  actions,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-3.5', className)}>
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {icon && <span className="text-accent">{icon}</span>}
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[13.5px] font-semibold text-ink">{title}</h2>
          {subtitle && <p className="mt-0.5 truncate text-xs text-ink-faint">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 basis-full flex-wrap items-center gap-2 sm:basis-auto">{actions}</div>}
    </div>
  );
}
