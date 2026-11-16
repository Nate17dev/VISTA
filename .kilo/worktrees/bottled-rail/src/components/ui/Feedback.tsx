import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X, Sparkles } from 'lucide-react';
import { cn } from '@/utils/cn';
import { VistaRobot } from '@/components/robot/VistaRobot';
import { summonAssistant } from '@/services/assistant-bus';

/* ── Toasts ───────────────────────────────────────────────────────── */

export type ToastTone = 'success' | 'info' | 'warning' | 'error';

export interface Toast {
  id: string;
  tone: ToastTone;
  title: string;
  detail?: string;
}

interface ToastContextValue {
  push: (toast: Omit<Toast, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue>({ push: () => undefined });

export const useToast = (): ToastContextValue => useContext(ToastContext);

const TONE_META: Record<ToastTone, { icon: ReactNode; className: string }> = {
  success: { icon: <CheckCircle2 className="h-4 w-4" />, className: 'text-state-ok border-state-ok/30' },
  info: { icon: <Info className="h-4 w-4" />, className: 'text-accent border-accent/30' },
  warning: { icon: <AlertTriangle className="h-4 w-4" />, className: 'text-sev-medium border-sev-medium/30' },
  error: { icon: <XCircle className="h-4 w-4" />, className: 'text-sev-critical border-sev-critical/30' },
};

export function ToastProvider({ children }: { children: ReactNode }): JSX.Element {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => setToasts((current) => current.filter((t) => t.id !== id)), []);

  const push = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((current) => [...current.slice(-3), { ...toast, id }]);
      window.setTimeout(() => dismiss(id), 5_000);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="vista-toast-stack pointer-events-none fixed bottom-5 right-5 z-[1100] flex w-[360px] flex-col gap-2 transition-transform duration-300 ease-swift">
          {toasts.map((toast) => {
            const meta = TONE_META[toast.tone];
            return (
              <div
                key={toast.id}
                className={cn(
                  'panel pointer-events-auto flex animate-fade-up items-start gap-3 border px-4 py-3 shadow-lift',
                  meta.className,
                )}
              >
                <span className="mt-0.5 shrink-0">{meta.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-ink">{toast.title}</p>
                  {toast.detail ? <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{toast.detail}</p> : null}
                </div>
                <button
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss"
                  data-cursor="action"
                  className="shrink-0 text-ink-dim transition-colors hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}

/* ── Tooltip ──────────────────────────────────────────────────────── */

export function Tooltip({
  content,
  children,
  side = 'top',
  className,
}: {
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}): JSX.Element {
  const position = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  }[side];

  return (
    <span className={cn('group/tip relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          'pointer-events-none absolute z-[1200] w-max max-w-[260px] rounded-md border border-hairline/70 bg-surface-3/95 px-2.5 py-1.5 text-[11px] leading-relaxed text-ink-muted opacity-0 shadow-lift backdrop-blur transition-opacity duration-150 group-hover/tip:opacity-100',
          position,
        )}
      >
        {content}
      </span>
    </span>
  );
}

/* ── Skeleton / empty ─────────────────────────────────────────────── */

export function Skeleton({ className }: { className?: string }): JSX.Element {
  return <div className={cn('skeleton', className)} />;
}

export function SkeletonRows({ rows = 5, className }: { rows?: number; className?: string }): JSX.Element {
  return (
    <div className={cn('space-y-2 p-4', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

/**
 * An empty region.
 *
 * Where there is something useful to ask about the absence — why a filter
 * returned nothing, what to do with a queue that has emptied — pass `ask` and
 * the assistant appears beside the message with that question ready. An empty
 * state that only says "no data" tells the user something they can already
 * see.
 */
export function EmptyState({
  icon,
  title,
  description,
  action,
  ask,
  askLabel = 'Ask VISTA AI',
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** A question to hand to the assistant, with the robot alongside it. */
  ask?: string;
  askLabel?: string;
  className?: string;
}): JSX.Element {
  return (
    <div className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}>
      {ask ? (
        <div className="mb-3 opacity-90">
          <VistaRobot expression="idle" size={46} still />
        </div>
      ) : icon ? (
        <div className="mb-3 text-ink-dim">{icon}</div>
      ) : null}

      <p className="text-[13px] font-medium text-ink-muted">{title}</p>
      {description ? <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-ink-faint">{description}</p> : null}

      {ask || action ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {action}
          {ask ? (
            <button
              type="button"
              onClick={() => summonAssistant({ prompt: ask })}
              data-cursor="action"
              className="inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/[0.07] px-2.5 py-1.5 text-[11.5px] text-accent transition-colors hover:bg-accent/[0.12]"
            >
              <Sparkles className="h-3 w-3" />
              {askLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ── Progress ─────────────────────────────────────────────────────── */

export function ProgressBar({
  value,
  tone = 'accent',
  className,
  animated,
  height = 'h-1.5',
}: {
  value: number;
  tone?: 'accent' | 'ok' | 'warn' | 'bad';
  className?: string;
  animated?: boolean;
  height?: string;
}): JSX.Element {
  const colors = {
    accent: 'from-accent-blue to-accent',
    ok: 'from-state-ok/70 to-state-ok',
    warn: 'from-sev-medium/70 to-sev-medium',
    bad: 'from-sev-critical/70 to-sev-critical',
  };
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-white/[0.06]', height, className)}>
      <div
        className={cn(
          'h-full rounded-full bg-gradient-to-r transition-[width] duration-500 ease-swift',
          colors[tone],
          animated && 'relative overflow-hidden',
        )}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      >
        {animated ? (
          <span className="absolute inset-y-0 left-0 w-1/3 animate-sweep bg-gradient-to-r from-transparent via-white/25 to-transparent motion-optional" />
        ) : null}
      </div>
    </div>
  );
}
