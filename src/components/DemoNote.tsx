import { useSession } from '@/app/session';
import { cn } from '@/lib/format';

/**
 * The bottom-right line on every visualization in the demo workspace.
 * Renders nothing in the live workspace: live panels show real data only.
 */
export function DemoNote({ className, suffix }: { className?: string; suffix?: string }): JSX.Element | null {
  const { mode } = useSession();
  if (mode !== 'demo') return null;
  return (
    <span className={cn('whitespace-nowrap font-mono text-[9px] tracking-[0.02em] text-ink-faint', className)}>
      illustrative demo workspace · not live data{suffix ? ` · ${suffix}` : ''}
    </span>
  );
}
