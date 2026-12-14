import type { ReactNode } from 'react';
import { AlertTriangle, Inbox, Loader2, PlugZap, RefreshCw, Sparkles } from 'lucide-react';
import { ApiError, errorMessage, isOffline } from '@/lib/api';
import { cn } from '@/lib/format';
import { Button } from './Button';

export function Skeleton({ className, style }: { className?: string; style?: React.CSSProperties }): JSX.Element {
  return (
    <div className={cn('relative overflow-hidden rounded-md bg-ink/[0.06]', className)} style={style} aria-hidden>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-ink/[0.07] to-transparent" />
    </div>
  );
}

export function SkeletonRows({ rows = 5, className }: { rows?: number; className?: string }): JSX.Element {
  return (
    <div className={cn('space-y-2.5 p-5', className)} role="status" aria-label="Loading">
      {/* rows shaped like content: an icon block, a title, a shorter detail, a value */}
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex h-9 items-center gap-3 opacity-0 [animation:skeleton-in_0.4s_ease-out_forwards]" style={{ animationDelay: `${i * 60}ms` }}>
          <Skeleton className="h-7 w-7 shrink-0 rounded-lg" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-2.5" style={{ width: `${[62, 48, 75, 55, 68, 42][i % 6]}%` } } />
            <Skeleton className="h-2" style={{ width: `${[34, 28, 40, 30, 36, 24][i % 6]}%` } } />
          </div>
          <Skeleton className="h-5 w-12 shrink-0 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function Spinner({ label, className }: { label?: string; className?: string }): JSX.Element {
  return (
    <div className={cn('flex items-center gap-2 text-xs text-ink-muted', className)} role="status">
      <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden />
      {label}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}>
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-raised text-ink-faint">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <p className="text-sm font-semibold text-ink">{title}</p>
      {body && <p className="mt-1 max-w-md text-xs leading-relaxed text-ink-muted">{body}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** The backend is not running: say so plainly, with its own reason. No figures are shown. */
export function OfflineState({ error, className, compact }: { error?: unknown; className?: string; compact?: boolean }): JSX.Element {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 text-center', compact ? 'py-6' : 'py-12', className)} role="status">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-raised text-ink-faint">
        <PlugZap className="h-5 w-5" />
      </div>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">Backend offline</p>
      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink-faint">
        {error ? errorMessage(error) : 'The VISTA backend is not running.'} Nothing is shown in its place.
      </p>
    </div>
  );
}

export function ErrorState({ error, onRetry, className }: { error: unknown; onRetry?: () => void; className?: string }): JSX.Element {
  if (isOffline(error)) return <OfflineState error={error} className={className} />;
  if (error instanceof ApiError && error.aiUnavailable) return <AiUnavailable error={error} onRetry={onRetry} className={className} />;
  // the demo workspace has no backend: that is a fact about the workspace, not a failure, and retrying cannot help
  if (error instanceof ApiError && error.code === 'demo')
    return (
      <div className={cn('flex flex-col items-center justify-center px-6 py-10 text-center', className)} role="status">
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-raised text-ink-muted">
          <Inbox className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold text-ink">Not in the demo workspace</p>
        <p className="mt-1 max-w-md text-xs text-ink-muted">{errorMessage(error)}</p>
        <p className="mt-1 max-w-md text-xs text-ink-faint">Switch to the live workspace to see this machine&apos;s details.</p>
      </div>
    );
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-10 text-center', className)} role="alert">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-bad/30 bg-bad/10 text-bad">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <p className="text-sm font-semibold text-ink">Couldn&apos;t load this</p>
      <p className="mt-1 max-w-md text-xs text-ink-muted">{errorMessage(error)}</p>
      {onRetry && (
        <Button size="sm" className="mt-4" icon={<RefreshCw className="h-3.5 w-3.5" />} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

/** AI is unavailable: say why, plainly. Never a placeholder analysis. */
export function AiUnavailable({ error, onRetry, className }: { error: unknown; onRetry?: () => void; className?: string }): JSX.Element {
  const notConfigured = error instanceof ApiError && (error.code === 'not_configured' || error.code === 'demo' || error.code === 'offline');
  return (
    <div className={cn('flex items-start gap-3 rounded-xl border border-ai/25 bg-ai/[0.06] p-4', className)} role="alert">
      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-ai" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-ink">AI analysis unavailable</p>
        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{errorMessage(error)}</p>
        {notConfigured && (
          <p className="mt-2 text-xs text-ink-faint">
            Nothing is shown in its place: VISTA does not generate substitute results. See Settings → AI Provider.
          </p>
        )}
      </div>
      {onRetry && !notConfigured && (
        <Button size="sm" variant="ghost" icon={<RefreshCw className="h-3.5 w-3.5" />} onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}
