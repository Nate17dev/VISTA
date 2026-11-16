import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/utils/cn';

export function CodeBlock({
  code,
  filename,
  language,
  className,
  maxHeight = 'max-h-[420px]',
  showLineNumbers = true,
}: {
  code: string;
  filename?: string;
  language?: string;
  className?: string;
  maxHeight?: string;
  showLineNumbers?: boolean;
}): JSX.Element {
  const [copied, setCopied] = useState(false);
  const lines = code.replace(/\n$/, '').split('\n');

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1_800);
    } catch {
      /* clipboard access can be denied; the code is still readable */
    }
  };

  return (
    <div className={cn('overflow-hidden rounded-card border border-hairline/60 bg-canvas-deep/70', className)}>
      <div className="flex items-center justify-between border-b border-hairline/45 bg-white/[0.02] px-3 py-1.5">
        <div className="flex items-center gap-2 text-[11px]">
          {filename ? <span className="mono text-ink-muted">{filename}</span> : null}
          {language ? (
            <span className="rounded border border-hairline/50 px-1.5 py-px text-[10px] uppercase tracking-wide text-ink-dim">
              {language}
            </span>
          ) : null}
        </div>
        <button
          onClick={copy}
          data-cursor="action"
          className="inline-flex items-center gap-1.5 rounded px-1.5 py-1 text-[11px] text-ink-faint transition-colors hover:bg-white/[0.06] hover:text-ink"
        >
          {copied ? <Check className="h-3 w-3 text-state-ok" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className={cn('overflow-auto', maxHeight)}>
        <pre className="mono min-w-full py-2 text-[12px] leading-[1.65]">
          {lines.map((line, i) => (
            <div key={i} className="flex hover:bg-white/[0.02]">
              {showLineNumbers ? (
                <span className="sticky left-0 w-11 shrink-0 select-none bg-canvas-deep/70 pr-3 text-right text-ink-dim">
                  {i + 1}
                </span>
              ) : null}
              <span
                className={cn(
                  'flex-1 whitespace-pre px-3 text-ink-muted',
                  /^\s*(#|\/\/|--)/.test(line) && 'text-ink-dim italic',
                  /^\s*[-+]\s/.test(line) && 'text-ink',
                )}
              >
                {line || ' '}
              </span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
