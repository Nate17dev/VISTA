import { motion } from 'framer-motion';
import { Ban, Check, CircleDashed, Loader2, Minus, X } from 'lucide-react';
import { cn } from '@/lib/format';
import type { Stage, StageState } from '@/lib/pipeline';

const STATE_STYLE: Record<StageState, { ring: string; text: string; label: string }> = {
  done: { ring: 'border-ok/40 bg-ok/10 text-ok', text: 'text-ink', label: 'Done' },
  active: { ring: 'border-accent/60 bg-accent/15 text-accent', text: 'text-ink', label: 'Running' },
  partial: { ring: 'border-warn/40 bg-warn/10 text-warn', text: 'text-ink', label: 'In progress' },
  waiting: { ring: 'border-line-strong bg-raised text-ink-faint', text: 'text-ink-muted', label: 'Waiting' },
  failed: { ring: 'border-bad/50 bg-bad/10 text-bad', text: 'text-ink', label: 'Failed' },
  cancelled: { ring: 'border-warn/40 bg-warn/10 text-warn', text: 'text-ink-muted', label: 'Cancelled' },
  skipped: { ring: 'border-line bg-transparent text-ink-faint/70', text: 'text-ink-faint', label: 'Not selected' },
  unavailable: { ring: 'border-line bg-transparent text-ink-faint/70', text: 'text-ink-faint', label: 'Unavailable' },
};

function StateIcon({ state }: { state: StageState }): JSX.Element {
  const c = 'h-3.5 w-3.5';
  switch (state) {
    case 'done':
      return <Check className={c} />;
    case 'active':
      return <Loader2 className={cn(c, 'animate-spin')} />;
    case 'failed':
      return <X className={c} />;
    case 'cancelled':
      return <Ban className={c} />;
    case 'skipped':
    case 'unavailable':
      return <Minus className={c} />;
    default:
      return <CircleDashed className={c} />;
  }
}

/**
 * The VISTA pipeline for one scan: TARGET → RECON → scanners → ANALYSIS →
 * PRIORITIZATION → REMEDIATION → VERIFICATION. Every state comes from the
 * backend (see lib/pipeline.ts); a progress bar appears only when a scanner
 * reports real progress.
 */
export function ScanPipeline({ stages, compact, columns, label = 'Pipeline' }: { stages: Stage[]; compact?: boolean; columns?: string; label?: string }): JSX.Element {
  const cols = columns ?? (compact ? 'grid-cols-3 sm:grid-cols-5 lg:grid-cols-9' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-9');
  return (
    <ol className={cn('grid gap-px overflow-hidden rounded-xl border border-line bg-line', cols)} aria-label={label}>
      {stages.map((s, i) => {
        const style = STATE_STYLE[s.state];
        return (
          <motion.li
            key={s.id}
            className="relative min-w-0 bg-panel px-3 py-3"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            aria-label={`${s.label}: ${style.label}. ${s.detail}`}
          >
            <div className="flex items-center gap-2">
              <span className={cn('flex h-6 w-6 shrink-0 items-center justify-center rounded-md border', style.ring)}>
                <StateIcon state={s.state} />
              </span>
              <span className="min-w-0">
                <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-faint">{String(i + 1).padStart(2, '0')}</span>
                <span className={cn('block truncate text-xs font-semibold', style.text)}>{s.label}</span>
              </span>
            </div>
            {!compact && <p className="mt-1.5 line-clamp-2 min-h-[2rem] text-2xs leading-4 text-ink-faint" title={s.detail}>{s.detail}</p>}
            {s.state === 'active' && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-accent/15">
                {typeof s.percent === 'number' ? (
                  <motion.span className="block h-full bg-accent" initial={{ width: 0 }} animate={{ width: `${s.percent}%` }} transition={{ duration: 0.6 }} />
                ) : (
                  <span className="block h-full w-1/3 animate-scanline bg-gradient-to-r from-transparent via-accent to-transparent" />
                )}
              </span>
            )}
            {s.state === 'failed' && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-bad/70" />}
            {s.state === 'done' && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-ok/40" />}
          </motion.li>
        );
      })}
    </ol>
  );
}
