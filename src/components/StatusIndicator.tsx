import type { ReactNode } from 'react';
import { cn } from '@/lib/format';

export type StatusTone = 'ok' | 'warn' | 'bad' | 'accent' | 'ai' | 'idle';

const DOT: Record<StatusTone, string> = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  bad: 'bg-bad',
  accent: 'bg-accent',
  ai: 'bg-ai',
  idle: 'bg-ink-faint/60',
};

const TEXT: Record<StatusTone, string> = {
  ok: 'text-ok',
  warn: 'text-warn',
  bad: 'text-bad',
  accent: 'text-accent-soft',
  ai: 'text-ai-soft',
  idle: 'text-ink-faint',
};

/** A status light with a label. `live` adds a slow pulse for things in progress. */
export function StatusIndicator({
  tone,
  label,
  live,
  detail,
  className,
}: {
  tone: StatusTone;
  label: ReactNode;
  live?: boolean;
  detail?: ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-2', className)}>
      <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
        {live && <span className={cn('absolute inset-0 animate-ping2 rounded-full', DOT[tone])} />}
        <span className={cn('relative h-2 w-2 rounded-full', DOT[tone])} />
      </span>
      <span className={cn('font-mono text-[10.5px] uppercase tracking-[0.14em]', TEXT[tone])}>{label}</span>
      {detail && <span className="truncate text-xs text-ink-faint">{detail}</span>}
    </span>
  );
}
