import { useState } from 'react';
import { ArrowRight, Command, Sparkles } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAppState } from '@/hooks/useAppState';
import { summonAssistant } from '@/services/assistant-bus';
import { quickActionsFor } from '@/services/ai.service';
import type { AssistantContext } from '@/services/ai.service';

/**
 * The command bar at the top of the dashboard.
 *
 * Typing here and pressing Enter hands the question straight to the assistant,
 * which opens with the answer already streaming — the robot is the destination,
 * so there is no second place to go and ask.
 */
export function AskVistaBar({ context, className }: { context: AssistantContext; className?: string }): JSX.Element {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const { setPaletteOpen } = useAppState();
  const suggestions = quickActionsFor(context).slice(0, 4);

  const send = (prompt: string): void => {
    const text = prompt.trim();
    if (!text) return;
    setValue('');
    summonAssistant({ prompt: text });
  };

  return (
    <div className={cn('vista-askbar', focused && 'vista-askbar--focused', className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(value);
        }}
        className="relative flex items-center gap-3 px-4 py-3"
      >
        <Sparkles className={cn('h-4 w-4 shrink-0 transition-colors', focused ? 'text-accent' : 'text-accent/70')} />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          data-cursor="text"
          aria-label="Ask VISTA AI"
          placeholder="Ask VISTA anything…"
          className="min-w-0 flex-1 bg-transparent text-[14px] text-ink placeholder:text-ink-dim focus:outline-none"
        />

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          data-cursor="action"
          title="Command palette"
          className="mono hidden shrink-0 items-center gap-0.5 rounded border border-hairline/60 px-1.5 py-1 text-[10px] text-ink-dim transition-colors hover:border-accent/30 hover:text-accent sm:inline-flex"
        >
          <Command className="h-2.5 w-2.5" />K
        </button>

        <button
          type="submit"
          disabled={!value.trim()}
          aria-label="Ask VISTA"
          data-cursor={value.trim() ? 'action' : 'disabled'}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gradient-to-b from-accent/95 to-accent-deep text-canvas-deep transition-all hover:from-accent disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] px-4 py-2.5">
        <span className="text-[10px] uppercase tracking-[0.1em] text-ink-dim">Try</span>
        {suggestions.map((action) => (
          <button
            key={action.id}
            onClick={() => send(action.prompt)}
            data-cursor="action"
            className="rounded border border-hairline/50 px-2 py-1 text-[11px] text-ink-faint transition-colors hover:border-accent/30 hover:bg-accent/[0.06] hover:text-accent"
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
}
