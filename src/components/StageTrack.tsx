import type { CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Ban, Check, CircleDashed, Loader2, Minus, X } from 'lucide-react';
import { cn } from '@/lib/format';
import type { Stage, StageState } from '@/lib/pipeline';

/* ────────────────────────────────────────────────────────────────────
 * A pipeline drawn as a lit track: a beam fills up to the furthest stage
 * that has started, a light runs along it, the running stage pulses and
 * a failed one turns red. Horizontal on wide screens, vertical on narrow
 * ones. Every state comes from the caller's real stage data.
 * ──────────────────────────────────────────────────────────────────── */

const NODE: Record<StageState, string> = {
  done: 'border-ok bg-ok text-canvas shadow-[0_0_14px_rgb(var(--c-ok)/0.45)]',
  active: 'border-accent bg-accent/15 text-accent shadow-[0_0_18px_rgb(var(--c-accent)/0.5)]',
  partial: 'border-warn bg-warn/15 text-warn',
  waiting: 'border-line-strong bg-panel text-ink-faint',
  failed: 'border-bad bg-bad text-canvas shadow-[0_0_14px_rgb(var(--c-bad)/0.5)]',
  cancelled: 'border-warn/60 bg-warn/10 text-warn',
  skipped: 'border-dashed border-line-strong bg-transparent text-ink-faint/70',
  unavailable: 'border-dashed border-line-strong bg-transparent text-ink-faint/70',
};

const SAY: Record<StageState, string> = {
  done: 'Done',
  active: 'Running',
  partial: 'In progress',
  waiting: 'Waiting',
  failed: 'Failed',
  cancelled: 'Cancelled',
  skipped: 'Not selected',
  unavailable: 'Unavailable',
};

function Icon({ state }: { state: StageState }): JSX.Element {
  const c = 'h-4 w-4';
  if (state === 'done') return <Check className={c} strokeWidth={3} />;
  if (state === 'active') return <Loader2 className={cn(c, 'animate-spin')} />;
  if (state === 'failed') return <X className={c} strokeWidth={3} />;
  if (state === 'cancelled') return <Ban className={c} />;
  if (state === 'skipped' || state === 'unavailable') return <Minus className={c} />;
  return <CircleDashed className={c} />;
}

const STARTED: StageState[] = ['done', 'active', 'partial', 'failed', 'cancelled'];

export function StageTrack({ stages, label = 'Pipeline' }: { stages: Stage[]; label?: string }): JSX.Element {
  const reduced = useReducedMotion();
  const n = stages.length;
  const reached = stages.reduce((m, s, i) => (STARTED.includes(s.state) ? i : m), -1);
  const frac = n > 1 && reached > 0 ? reached / (n - 1) : 0;
  const failed = stages.some((s) => s.state === 'failed');
  const beam = failed ? 'from-ok via-warn to-bad' : 'from-ok via-accent to-accent';

  return (
    <div className="relative rounded-2xl border border-line bg-panel/60 px-4 py-5 lg:px-2" style={{ '--n': n } as CSSProperties}>
      {/* the track: horizontal on wide screens, vertical on narrow ones */}
      <div aria-hidden className="pointer-events-none absolute hidden h-[3px] rounded-full bg-line lg:block" style={{ top: 38, left: `calc(100% / ${n} / 2 + 8px)`, right: `calc(100% / ${n} / 2 + 8px)` }}>
        <motion.div
          className={cn('relative h-full origin-left rounded-full bg-gradient-to-r', beam)}
          initial={{ scaleX: reduced ? frac : 0 }}
          animate={{ scaleX: frac }}
          transition={{ duration: reduced ? 0 : 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        >
          {!reduced && frac > 0 && <span className="track-runner absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_4px_rgb(var(--c-accent)/0.7)]" />}
        </motion.div>
      </div>
      <div aria-hidden className="pointer-events-none absolute bottom-8 left-[33px] top-8 w-[3px] rounded-full bg-line lg:hidden">
        <motion.div className={cn('h-full origin-top rounded-full bg-gradient-to-b', beam)} initial={{ scaleY: reduced ? frac : 0 }} animate={{ scaleY: frac }} transition={{ duration: reduced ? 0 : 1.1, delay: 0.15 }} />
      </div>

      <ol className="relative grid gap-4 lg:grid-cols-[repeat(var(--n),minmax(0,1fr))] lg:gap-1" aria-label={label}>
        {stages.map((s, i) => (
          <motion.li
            key={s.id}
            className="flex min-w-0 items-start gap-3 lg:flex-col lg:items-center lg:gap-2 lg:text-center"
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.06, type: 'spring', stiffness: 260, damping: 24 }}
            aria-label={`${s.label}: ${SAY[s.state]}. ${s.detail}`}
          >
            <span className="relative flex shrink-0 items-center justify-center">
              {s.state === 'active' && !reduced && <span className="absolute inset-0 animate-ping rounded-full bg-accent/40" />}
              <motion.span
                className={cn('relative flex h-9 w-9 items-center justify-center rounded-full border-2 transition-colors', NODE[s.state])}
                whileHover={reduced ? undefined : { scale: 1.12 }}
              >
                <Icon state={s.state} />
              </motion.span>
            </span>
            <span className="min-w-0 lg:px-1">
              <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-ink-faint">{String(i + 1).padStart(2, '0')}</span>
              <span className={cn('block truncate text-[12.5px] font-semibold', s.state === 'waiting' || s.state === 'skipped' || s.state === 'unavailable' ? 'text-ink-muted' : 'text-ink')}>{s.label}</span>
              <span className="mt-0.5 line-clamp-2 text-2xs leading-4 text-ink-faint" title={s.detail}>
                {s.detail}
              </span>
              {s.state === 'active' && typeof s.percent === 'number' && (
                <span className="mx-auto mt-1.5 block h-1 w-full max-w-[90px] overflow-hidden rounded-full bg-accent/15">
                  <motion.span className="block h-full bg-accent" initial={{ width: 0 }} animate={{ width: `${s.percent}%` }} transition={{ duration: 0.6 }} />
                </span>
              )}
            </span>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
