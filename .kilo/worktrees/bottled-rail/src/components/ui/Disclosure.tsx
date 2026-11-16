import { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export function Disclosure({
  title,
  subtitle,
  children,
  defaultOpen = false,
  icon,
  meta,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  icon?: ReactNode;
  meta?: ReactNode;
  className?: string;
}): JSX.Element {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={cn('overflow-hidden rounded-card border border-hairline/50 bg-white/[0.015]', className)}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        data-cursor="action"
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-white/[0.03]"
      >
        <ChevronRight
          className={cn('h-4 w-4 shrink-0 text-ink-faint transition-transform duration-200', open && 'rotate-90 text-accent')}
        />
        {icon ? <span className="shrink-0 text-accent/80">{icon}</span> : null}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-ink">{title}</span>
          {subtitle ? <span className="mt-0.5 block truncate text-xs text-ink-faint">{subtitle}</span> : null}
        </span>
        {meta ? <span className="shrink-0">{meta}</span> : null}
      </button>
      <div
        className={cn('grid transition-[grid-template-rows] duration-300 ease-swift', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
      >
        <div className="overflow-hidden">
          <div className="border-t border-hairline/40 px-4 py-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
