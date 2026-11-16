import { useEffect, useRef, type ReactNode } from 'react';
import { TerminalSquare } from 'lucide-react';
import { cn } from '@/lib/format';

/**
 * A read-only terminal view of real output (scanner stderr, backend log).
 * Text only - scanner output is untrusted and is never rendered as markup.
 */
export function CommandConsole({
  title,
  lines,
  empty = 'No output.',
  live,
  actions,
  height = 260,
  className,
}: {
  title: string;
  lines: string[];
  empty?: string;
  live?: boolean;
  actions?: ReactNode;
  height?: number;
  className?: string;
}): JSX.Element {
  const box = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);

  useEffect(() => {
    const el = box.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <section className={cn('overflow-hidden rounded-xl border border-line-strong bg-[#060607]', className)} aria-label={title}>
      <header className="flex items-center gap-2 border-b border-line bg-panel/80 px-3 py-2">
        <span className="flex gap-1" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-bad/60" />
          <span className="h-2 w-2 rounded-full bg-warn/60" />
          <span className="h-2 w-2 rounded-full bg-ok/60" />
        </span>
        <TerminalSquare className="ml-1 h-3.5 w-3.5 text-ink-faint" aria-hidden />
        <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-ink-muted">{title}</span>
        {live && (
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-accent-soft">
            <span className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-accent" /> live
          </span>
        )}
        {actions}
      </header>
      <div
        ref={box}
        onScroll={(e) => {
          const el = e.currentTarget;
          pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className="overflow-auto px-3 py-2 font-mono text-[11.5px] leading-[1.6] text-ink-muted"
        style={{ height }}
        tabIndex={0}
        role="log"
        aria-live={live ? 'polite' : 'off'}
      >
        {lines.length === 0 ? (
          <p className="text-ink-faint">{empty}</p>
        ) : (
          lines.map((line, i) => (
            <div key={i} className="flex gap-3 whitespace-pre-wrap break-all">
              <span className="w-8 shrink-0 select-none text-right text-ink-faint/50 tabular">{i + 1}</span>
              <span className={cn(/error|fail|refused|denied/i.test(line) ? 'text-bad/90' : /warn/i.test(line) ? 'text-warn/90' : undefined)}>{line}</span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
