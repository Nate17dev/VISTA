import { Sparkles, ShieldQuestion } from 'lucide-react';
import { cn } from '@/utils/cn';

/**
 * Every surface carrying model output states what that output is: a draft for
 * an engineer to check, never a verdict. This component is the only way that
 * statement is made, so it cannot drift between screens.
 */
export function AiNotice({
  variant = 'inline',
  confidence,
  model,
  className,
}: {
  variant?: 'inline' | 'banner';
  confidence?: number;
  model?: string;
  className?: string;
}): JSX.Element {
  if (variant === 'banner') {
    return (
      <div className={cn('flex items-start gap-3 rounded-card border border-accent/20 bg-accent/[0.05] px-4 py-3', className)}>
        <ShieldQuestion className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        <div className="min-w-0 text-xs leading-relaxed text-ink-muted">
          <p className="font-medium text-ink">AI-assisted analysis — validate before acting</p>
          <p className="mt-1">
            VISTA Intelligence drafts an interpretation from scanner output. It can be wrong about impact, reachability and business
            context. A security engineer confirms every conclusion against the evidence before it changes a decision, a severity or
            a remediation.
          </p>
          {model || confidence !== undefined ? (
            <p className="mono mt-1.5 text-[11px] text-ink-faint">
              {model ? `Model ${model}` : null}
              {model && confidence !== undefined ? ' · ' : null}
              {confidence !== undefined ? `Confidence ${Math.round(confidence * 100)}%` : null}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded border border-accent/25 bg-accent/[0.07] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-accent',
        className,
      )}
      title="Model output. Requires analyst validation before it drives a decision."
    >
      <Sparkles className="h-2.5 w-2.5" />
      AI draft
    </span>
  );
}
