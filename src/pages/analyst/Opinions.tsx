import { Cloud, Laptop, Loader2 } from 'lucide-react';
import { errorMessage } from '@/lib/api';
import { cn, timeAgo } from '@/lib/format';
import { differences, type EngineInfo } from '@/lib/opinions';
import type { AIEngineId, Analysis } from '@/lib/types';

/** Both AI answers on one finding: which is shown, how each run went, and where they differ. */
export function Opinions({ engines, opinions, shown, running, errors, onPick }: {
  engines: EngineInfo[];
  opinions: Analysis[];
  shown: AIEngineId;
  running: AIEngineId[];
  errors: Partial<Record<AIEngineId, unknown>>;
  onPick: (id: AIEngineId) => void;
}): JSX.Element {
  const by = (id: AIEngineId): Analysis | undefined => opinions.find((o) => (o.engine ?? 'main') === id);
  const main = by('main');
  const local = by('local');
  const settled = running.length === 0 && !errors.main && !errors.local;
  const differ = main && local ? differences(main, local) : [];
  return (
    <section className="card mb-4 px-5 py-3" aria-label="AI opinions">
      <div className="grid gap-3 md:grid-cols-2" role="group" aria-label="Which answer to show">
        {engines.map((e) => {
          const o = by(e.id);
          const Icon = e.onThisMachine ? Laptop : Cloud;
          const busy = running.includes(e.id);
          return (
            <button
              key={e.id}
              type="button"
              disabled={!o}
              aria-pressed={shown === e.id && Boolean(o)}
              onClick={() => onPick(e.id)}
              className={cn('flex min-w-0 items-start gap-3 rounded-[8px] border px-3 py-2 text-left transition-colors', shown === e.id && o ? 'border-ai/50 bg-ai/[0.08]' : 'border-line enabled:hover:border-line-strong')}
            >
              {busy ? <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-ai" aria-hidden /> : <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ai" aria-hidden />}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-medium text-ink">
                  {e.label} <span className="font-mono text-[10.5px] font-normal text-ink-faint">{o?.model ?? e.model}</span>
                </span>
                <span className={cn('block text-[11px]', errors[e.id] && !busy ? 'text-warn' : 'text-ink-muted')}>
                  {busy
                    ? e.onThisMachine ? 'Working… the first run can take a minute or two to load the model' : 'Working…'
                    : errors[e.id]
                      ? `${errorMessage(errors[e.id])}${o ? ` Its last answer is from ${timeAgo(o.created_at)}.` : ''}`
                      : o
                        ? `Likelihood ${o.analysis.likelihood} · CVSS ${o.analysis.cvss_score?.toFixed(1) ?? 'not proposed'} · ${timeAgo(o.created_at)}`
                        : 'Not run yet. Choose Re-run to add it.'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {settled && main && local && (
        <p className={cn('mt-2 text-[11px]', differ.length ? 'text-warn' : 'text-ok')}>
          {differ.length
            ? `They disagree on ${differ.map((d) => `${d.what} (${d.main} online, ${d.local} on this computer)`).join(' and ')}. Check the evidence before deciding.`
            : 'Both agree on likelihood and severity.'}
        </p>
      )}
    </section>
  );
}
