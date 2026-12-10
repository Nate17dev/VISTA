import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/format';

/**
 * The card used for a screen's lead panel. It once carried HUD corner
 * brackets and a designation tag; the clean design shows neither, so
 * `designation` is accepted and ignored.
 */
export function HudFrame({
  children,
  designation: _designation,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { designation?: string }): JSX.Element {
  return (
    <div className={cn('card relative', className)} {...rest}>
      {children}
    </div>
  );
}
