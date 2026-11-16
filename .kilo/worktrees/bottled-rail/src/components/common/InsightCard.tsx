import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Info } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Tooltip } from '@/components/ui';
import type { Insight, InsightTone } from '@/services/insights.service';

const TONE: Record<InsightTone, { edge: string; text: string; wash: string }> = {
  critical: { edge: 'rgb(255 92 120 / 0.55)', text: 'text-sev-critical', wash: 'rgb(255 92 120 / 0.05)' },
  warning: { edge: 'rgb(255 154 60 / 0.5)', text: 'text-sev-high', wash: 'rgb(255 154 60 / 0.045)' },
  positive: { edge: 'rgb(46 230 168 / 0.5)', text: 'text-state-ok', wash: 'rgb(46 230 168 / 0.04)' },
  neutral: { edge: 'rgb(34 211 238 / 0.5)', text: 'text-accent', wash: 'rgb(34 211 238 / 0.04)' },
};

/**
 * An AI insight.
 *
 * Every one of these is derived from records in the workspace, so each card
 * carries the basis it was computed from — an insight you cannot check is just
 * an assertion with a nice border.
 */
export function InsightCard({
  insight,
  className,
  style,
}: {
  insight: Insight;
  className?: string;
  style?: React.CSSProperties;
}): JSX.Element {
  const tone = TONE[insight.tone];

  return (
    <article
      data-cursor="target"
      className={cn('vista-insight group relative flex flex-col overflow-hidden rounded-panel px-4 py-3.5', className)}
      style={{ ...style, ['--insight-edge' as string]: tone.edge, ['--insight-wash' as string]: tone.wash }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className={cn('inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em]', tone.text)}>
          <Sparkles className="h-3 w-3" />
          VISTA AI insight
        </span>
        <Tooltip side="left" content={insight.basis}>
          <span className="shrink-0 text-ink-dim transition-colors group-hover:text-ink-faint">
            <Info className="h-3.5 w-3.5" />
          </span>
        </Tooltip>
      </div>

      <div className="mt-2.5 flex items-start gap-3">
        {insight.metric ? (
          <span className={cn('mono shrink-0 text-[26px] font-semibold leading-none', tone.text)}>{insight.metric}</span>
        ) : null}
        <h3 className="min-w-0 text-[13.5px] font-medium leading-snug text-ink">{insight.title}</h3>
      </div>

      <p className="mt-2 flex-1 text-[12px] leading-relaxed text-ink-muted">{insight.body}</p>

      {insight.action ? (
        <Link
          to={insight.action.to}
          data-cursor="action"
          className={cn(
            'mt-3 inline-flex w-fit items-center gap-1.5 rounded-md border border-hairline/55 px-2 py-1 text-[11px] transition-colors',
            'text-ink-faint hover:border-accent/35 hover:bg-accent/[0.07] hover:text-accent',
          )}
        >
          {insight.action.label}
          <ArrowRight className="h-3 w-3" />
        </Link>
      ) : null}
    </article>
  );
}
