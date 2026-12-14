import type { ReactNode } from 'react';
import { Check, CircleDashed, Sparkles, TriangleAlert, X } from 'lucide-react';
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

/** Each tone as an RGB triplet token, for inline styles (`rgb(var(--x) / a)`). */
export const TONE_RGB: Record<StatusTone, string> = {
  ok: 'var(--c-ok)',
  warn: 'var(--c-warn)',
  bad: 'var(--c-bad)',
  accent: 'var(--c-accent)',
  ai: 'var(--c-ai)',
  idle: 'var(--c-ink-faint)',
};

/**
 * A health orb: a tone-coloured core in a ring. A ready (ok) tool sweeps a
 * radar line around its ring; anything else stays still, so motion itself
 * says "working".
 */
export function HealthOrb({ tone, children, size = 40 }: { tone: StatusTone; children?: ReactNode; size?: number }): JSX.Element {
  const rgb = TONE_RGB[tone];
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center rounded-full" style={{ width: size, height: size, background: `radial-gradient(circle, rgb(${rgb} / 0.22), rgb(${rgb} / 0.04) 70%)`, boxShadow: `inset 0 0 0 1px rgb(${rgb} / 0.4)` }} aria-hidden>
      {tone === 'ok' && <span className="orb-sweep absolute inset-0 rounded-full" style={{ background: `conic-gradient(from 0deg, transparent 0 72%, rgb(${rgb} / 0.55) 100%)` }} />}
      <span className="relative flex items-center justify-center" style={{ color: `rgb(${rgb})` }}>
        {children}
      </span>
    </span>
  );
}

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
      <StatusGlyph tone={tone} live={live} />
      <span className={cn('text-[11.5px] font-semibold', TEXT[tone])}>{label}</span>
      {detail && <span className="truncate text-xs text-ink-faint">{detail}</span>}
    </span>
  );
}

const GLYPH_BG: Record<StatusTone, string> = {
  ok: 'bg-ok/15 text-ok',
  warn: 'bg-warn/15 text-warn',
  bad: 'bg-bad/15 text-bad',
  accent: 'bg-accent/15 text-accent',
  ai: 'bg-ai/15 text-ai',
  idle: 'bg-ink/[0.06] text-ink-faint',
};

/** A small round badge whose icon says the state: tick, cross, warning, sparkle, idle ring, or a live core. */
export function StatusGlyph({ tone, live }: { tone: StatusTone; live?: boolean }): JSX.Element {
  const icon = 'h-[10px] w-[10px]';
  return (
    <span className={cn('relative flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full', GLYPH_BG[tone])} aria-hidden>
      {live && <span className={cn('absolute inset-0 animate-ping2 rounded-full opacity-40', DOT[tone])} />}
      {tone === 'ok' ? (
        <Check className={icon} strokeWidth={3} />
      ) : tone === 'bad' ? (
        <X className={icon} strokeWidth={3} />
      ) : tone === 'warn' ? (
        <TriangleAlert className={icon} strokeWidth={2.6} />
      ) : tone === 'ai' ? (
        <Sparkles className={icon} strokeWidth={2.4} />
      ) : tone === 'idle' ? (
        <CircleDashed className={icon} strokeWidth={2.4} />
      ) : (
        <span className={cn('h-[7px] w-[7px] rounded-full', DOT[tone])} />
      )}
    </span>
  );
}
