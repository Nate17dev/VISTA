import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/utils/cn';
import { BREADCRUMB_TITLES } from './navigation';
import { WorkflowRail } from '@/components/common/WorkflowRail';
import type { WorkflowStage } from '@/components/common/WorkflowRail';

export interface Crumb {
  label: string;
  to?: string;
}

export function PageHeader({
  title,
  description,
  actions,
  crumbs,
  stage,
  meta,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  crumbs?: Crumb[];
  stage?: WorkflowStage;
  meta?: ReactNode;
  className?: string;
}): JSX.Element {
  const location = useLocation();

  const derived: Crumb[] =
    crumbs ??
    location.pathname
      .split('/')
      .filter(Boolean)
      .map((segment, i, all) => ({
        label: BREADCRUMB_TITLES[segment] ?? segment,
        to: i < all.length - 1 ? `/${all.slice(0, i + 1).join('/')}` : undefined,
      }));

  return (
    <div className={cn('border-b border-hairline/40 bg-canvas-deep/30 px-4 pb-4 pt-3.5 md:px-6', className)}>
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-dim">
        <Link
          to="/dashboard"
          data-cursor="action"
          className="inline-flex items-center gap-1 transition-colors hover:text-ink-muted"
        >
          <Home className="h-3 w-3" />
        </Link>
        {derived.map((crumb, i) => (
          <span key={`${crumb.label}-${i}`} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3 opacity-50" />
            {crumb.to ? (
              <Link to={crumb.to} data-cursor="action" className="transition-colors hover:text-ink-muted">
                {crumb.label}
              </Link>
            ) : (
              <span className="text-ink-faint">{crumb.label}</span>
            )}
          </span>
        ))}
      </div>

      <div className="mt-2.5 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-[19px] font-semibold tracking-tight text-ink md:text-[21px]">{title}</h1>
          {description ? <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-ink-muted">{description}</p> : null}
          {meta ? <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2">{meta}</div> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>

      {stage ? <WorkflowRail active={stage} className="mt-3.5" /> : null}
    </div>
  );
}
