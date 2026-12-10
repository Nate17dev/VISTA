import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/format';

const CORNERS = [
  'left-0 top-0 rounded-tl-xl border-l-2 border-t-2',
  'right-0 top-0 rounded-tr-xl border-r-2 border-t-2',
  'left-0 bottom-0 rounded-bl-xl border-l-2 border-b-2',
  'right-0 bottom-0 rounded-br-xl border-r-2 border-b-2',
];

/**
 * A `.card` with HUD-style corner brackets and an optional designation tag,
 * for the one or two panels per screen that should read as an instrument
 * readout rather than a list container.
 */
export function HudFrame({
  children,
  designation,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { designation?: string }): JSX.Element {
  // `overflow-hidden` would cut the designation tag, which sits on the top border.
  // Clip instead, with a margin wide enough for the tag.
  const clipped = className?.includes('overflow-hidden');
  return (
    <div
      className={cn('card relative', clipped ? className!.replace('overflow-hidden', '[overflow:clip] [overflow-clip-margin:12px]') : className)}
      {...rest}
    >
      {designation && (
        <span className="absolute left-5 top-0 z-10 -translate-y-1/2 rounded bg-panel px-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-accent">
          {designation}
        </span>
      )}
      {CORNERS.map((c) => (
        <span key={c} className={cn('pointer-events-none absolute h-3.5 w-3.5 border-accent/40', c)} aria-hidden />
      ))}
      {children}
    </div>
  );
}
