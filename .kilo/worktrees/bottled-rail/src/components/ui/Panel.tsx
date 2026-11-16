import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds the cursor targeting state — use for surfaces worth inspecting. */
  analysable?: boolean;
  accent?: boolean;
  flat?: boolean;
}

export function Panel({ analysable, accent, flat, className, children, ...rest }: PanelProps): JSX.Element {
  return (
    <div
      data-cursor={analysable ? 'target' : undefined}
      className={cn(
        flat ? 'panel-flat' : 'panel',
        accent && 'accent-rule',
        analysable && 'transition-colors duration-200 hover:border-accent/25',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export interface PanelHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  icon?: ReactNode;
  className?: string;
  dense?: boolean;
}

export function PanelHeader({ title, subtitle, actions, icon, className, dense }: PanelHeaderProps): JSX.Element {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 border-b border-hairline/45',
        dense ? 'px-4 py-2.5' : 'px-5 py-4',
        className,
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {icon ? <div className="mt-0.5 text-accent/80">{icon}</div> : null}
        <div className="min-w-0">
          <h3 className="truncate text-[13px] font-semibold tracking-tight text-ink">{title}</h3>
          {subtitle ? <p className="mt-0.5 text-xs leading-relaxed text-ink-faint">{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
