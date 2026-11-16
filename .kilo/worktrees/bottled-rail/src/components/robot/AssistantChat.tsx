import { useEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { Link } from 'react-router-dom';
import { Send, Minus, Maximize2, Minimize2, X, RotateCcw, RotateCw, User, Mic, Square, AlertTriangle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { shortTime, absoluteTime } from '@/utils/format';
import { useDictation } from '@/hooks/useDictation';
import { quickActionsFor, ASSISTANT_GREETING, AI_MODEL } from '@/services/ai.service';
import type { AssistantContext } from '@/services/ai.service';
import type { AssistantChatState } from '@/hooks/useVistaAssistant';

export interface AssistantChatProps {
  /** True while the panel is playing its exit, so it can animate out. */
  closing: boolean;
  expanded: boolean;
  /** The empty box in the header the flying robot docks into. */
  robotSlotRef: RefObject<HTMLDivElement>;
  context: AssistantContext;
  reduced: boolean;
  chat: AssistantChatState;
  onClose: () => void;
  onMinimize: () => void;
  onToggleExpand: () => void;
  /** Lets the robot listen visibly while the microphone is live. */
  onVoiceState?: (listening: boolean) => void;
}

export function AssistantChat({
  closing,
  expanded,
  robotSlotRef,
  context,
  reduced,
  chat,
  onClose,
  onMinimize,
  onToggleExpand,
  onVoiceState,
}: AssistantChatProps): JSX.Element {
  const { messages, busy, canRetry, ask, retry, clear } = chat;
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const actions = quickActionsFor(context);

  // Dictation fills the composer; nothing is sent until the user presses send,
  // so a misheard phrase can be corrected rather than asked.
  const voice = useDictation((text) => {
    setDraft(text);
    inputRef.current?.focus();
  });
  const voiceRef = useRef(onVoiceState);
  voiceRef.current = onVoiceState;
  useEffect(() => {
    voiceRef.current?.(voice.listening);
  }, [voice.listening]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

  useEffect(() => {
    const t = window.setTimeout(() => inputRef.current?.focus(), 420);
    return () => window.clearTimeout(t);
  }, []);

  const submit = (prompt: string): void => {
    if (voice.listening) voice.stop();
    setDraft('');
    void ask(prompt);
  };

  return (
    <div
      role="dialog"
      aria-label="VISTA AI Assistant"
      data-closing={closing ? 'true' : undefined}
      className={cn(
        'vista-assistant-panel pointer-events-auto fixed z-[1250] flex flex-col overflow-hidden rounded-panel',
        // Glass, but readable first: the blur alone let dashboard charts show
        // straight through the message text.
        'border border-white/[0.1] backdrop-blur-2xl',
        'shadow-[0_28px_80px_-32px_rgb(0_0_0/0.95),0_0_0_1px_rgb(56_78_110/0.26)]',
        // Phone: a sheet that never overflows. Desktop: a panel beside the robot.
        'inset-x-3 bottom-[4.75rem] max-h-[min(76vh,620px)] md:inset-x-auto md:bottom-[7.25rem] md:right-6',
        expanded ? 'md:w-[520px] md:max-h-[min(82vh,760px)]' : 'md:w-[392px] md:max-h-[min(70vh,580px)]',
      )}
    >
      {/* Animated edge light along the top of the glass */}
      <span className="vista-assistant-edge pointer-events-none absolute inset-x-0 top-0 h-px" aria-hidden="true" />

      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center gap-2.5 border-b border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5">
        {/* The flying robot lands here — this box stays empty on purpose. */}
        <div ref={robotSlotRef} className="h-11 w-11 shrink-0" aria-hidden="true" />

        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold tracking-tight text-ink">VISTA AI</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-ink-faint">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-state-ok opacity-60 motion-optional" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-state-ok" />
            </span>
            Online
            <span className="text-ink-dim">·</span>
            <span className="mono truncate">{AI_MODEL}</span>
          </p>
        </div>

        <div className="flex shrink-0 items-center">
          {messages.length ? (
            <HeaderButton label="Clear conversation" onClick={clear}>
              <RotateCcw className="h-3.5 w-3.5" />
            </HeaderButton>
          ) : null}
          <HeaderButton label="Minimize" onClick={onMinimize}>
            <Minus className="h-3.5 w-3.5" />
          </HeaderButton>
          <HeaderButton label={expanded ? 'Collapse' : 'Expand'} onClick={onToggleExpand} className="hidden md:inline-flex">
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </HeaderButton>
          <HeaderButton label="Close VISTA AI Assistant" onClick={onClose} danger>
            <X className="h-3.5 w-3.5" />
          </HeaderButton>
        </div>
      </div>

      {/* ── Conversation ───────────────────────────────────────────── */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-3.5 py-4">
        {messages.length === 0 ? (
          <div className="vista-assistant-welcome">
            <p className="text-[15px] font-semibold tracking-tight text-ink">{ASSISTANT_GREETING[0]}</p>
            <p className="mt-1 text-[13px] text-ink-muted">{ASSISTANT_GREETING[1]}</p>

            <p className="mt-4 text-[11px] leading-relaxed text-ink-faint">
              I can work through the findings, scans and remediations in this workspace with you. I draft; you decide.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {actions.map((action, i) => (
                <button
                  key={action.id}
                  onClick={() => submit(action.prompt)}
                  data-cursor="action"
                  style={reduced ? undefined : { animationDelay: `${110 + i * 45}ms` }}
                  className="vista-glass-action"
                >
                  <span className="relative z-10">{action.label}</span>
                </button>
              ))}
            </div>

            {context.subject ? (
              <p className="mt-4 inline-flex max-w-full items-center gap-1.5 rounded border border-accent/25 bg-accent/[0.07] px-2 py-1 text-[10.5px] text-accent">
                <span className="shrink-0 opacity-70">Context</span>
                <span className="truncate">{context.label}</span>
              </p>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3.5">
            {messages.map((message) => (
              <div key={message.id} className={cn('flex gap-2.5', message.role === 'user' && 'flex-row-reverse')}>
                <span
                  className={cn(
                    'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border text-[9px] font-semibold',
                    message.role === 'user'
                      ? 'border-hairline/60 bg-white/[0.04] text-ink-faint'
                      : 'border-accent/30 bg-accent/[0.1] text-accent',
                  )}
                >
                  {message.role === 'user' ? <User className="h-3 w-3" /> : 'AI'}
                </span>
                <div className={cn('flex min-w-0 max-w-[86%] flex-col', message.role === 'user' && 'items-end')}>
                  <div
                    className={cn(
                      'w-full min-w-0 rounded-card border px-3 py-2',
                      message.failed
                        ? 'border-sev-critical/30 bg-sev-critical/[0.06]'
                        : message.role === 'user'
                          ? 'border-hairline/50 bg-white/[0.04]'
                          : 'border-accent/[0.18] bg-accent/[0.04]',
                    )}
                  >
                    {message.failed ? (
                      <p className="mb-1 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-sev-critical">
                        <AlertTriangle className="h-3 w-3" />
                        Not delivered
                      </p>
                    ) : null}
                    {message.pending && !message.content ? (
                      <Thinking />
                    ) : (
                      <div className="space-y-2 text-[12.5px] leading-relaxed text-ink-muted">
                        {renderBody(message.content)}
                        {message.pending ? (
                          <span className="ml-0.5 inline-block h-3 w-1.5 animate-pulse bg-accent align-middle motion-optional" />
                        ) : null}
                      </div>
                    )}

                    {message.citations?.length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5 border-t border-hairline/35 pt-2">
                        {message.citations.map((citation) =>
                          citation.href.startsWith('#') ? (
                            <Link
                              key={citation.href}
                              to={citation.href.replace('#', '')}
                              data-cursor="action"
                              className="rounded border border-hairline/50 px-1.5 py-0.5 text-[10px] text-ink-faint transition-colors hover:border-accent/30 hover:text-accent"
                            >
                              {citation.label}
                            </Link>
                          ) : (
                            <a
                              key={citation.href}
                              href={citation.href}
                              target="_blank"
                              rel="noreferrer"
                              data-cursor="action"
                              className="rounded border border-hairline/50 px-1.5 py-0.5 text-[10px] text-ink-faint transition-colors hover:border-accent/30 hover:text-accent"
                            >
                              {citation.label}
                            </a>
                          ),
                        )}
                      </div>
                    ) : null}
                  </div>

                  {/* Timestamps go under the bubble so they never crowd the text. */}
                  <span className="mono mt-1 px-1 text-[9.5px] text-ink-dim" title={absoluteTime(message.ts)}>
                    {message.pending && !message.content ? '…' : shortTime(message.ts)}
                  </span>
                </div>
              </div>
            ))}

            {canRetry && !busy ? (
              <div className="flex justify-center pt-0.5">
                <button
                  type="button"
                  onClick={() => void retry()}
                  data-cursor="action"
                  className="inline-flex items-center gap-1.5 rounded-md border border-hairline/60 px-2.5 py-1 text-[11px] text-ink-faint transition-colors hover:border-accent/35 hover:bg-accent/[0.07] hover:text-accent"
                >
                  <RotateCw className="h-3 w-3" />
                  Retry that question
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* ── Composer ───────────────────────────────────────────────── */}
      <div className="shrink-0 border-t border-white/[0.07] bg-white/[0.02] px-3.5 pb-3 pt-2.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft);
          }}
          className="flex items-end gap-2"
        >
          {voice.supported ? (
            <button
              type="button"
              onClick={voice.toggle}
              aria-pressed={voice.listening}
              aria-label={voice.listening ? 'Stop dictation' : 'Dictate a message'}
              title={voice.listening ? 'Stop dictation' : 'Dictate a message'}
              data-cursor="action"
              className={cn(
                'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border transition-colors',
                voice.listening
                  ? 'vista-mic-live border-accent/50 bg-accent/[0.12] text-accent'
                  : 'border-white/[0.08] bg-canvas-deep/50 text-ink-dim hover:border-accent/30 hover:text-accent',
              )}
            >
              {voice.listening ? <Square className="h-3 w-3" /> : <Mic className="h-3.5 w-3.5" />}
            </button>
          ) : null}

          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit(draft);
              }
            }}
            rows={1}
            data-cursor="text"
            placeholder="Ask VISTA AI…"
            aria-label="Message VISTA AI"
            className="max-h-24 min-h-[36px] flex-1 resize-none rounded-md border border-white/[0.08] bg-canvas-deep/50 px-3 py-2 text-[12.5px] leading-relaxed text-ink placeholder:text-ink-dim focus:border-accent/45 focus:outline-none focus:ring-1 focus:ring-accent/20"
          />
          <button
            type="submit"
            disabled={!draft.trim() || busy}
            aria-label="Send message"
            data-cursor={!draft.trim() || busy ? 'disabled' : 'action'}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-gradient-to-b from-accent/95 to-accent-deep text-canvas-deep transition-all hover:from-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
        {voice.listening ? (
          <p className="mt-2 text-[10px] text-accent">
            Listening — speech is transcribed by your system, then sent only when you press send.
          </p>
        ) : voice.error ? (
          <p className="mt-2 text-[10px] text-sev-high">{voice.error}</p>
        ) : (
          <p className="mt-2 text-[10px] leading-relaxed text-ink-dim">
            AI-assisted analysis over this workspace's demo dataset. Drafts to check against the evidence, not conclusions to act
            on.
          </p>
        )}
      </div>
    </div>
  );
}

function HeaderButton({
  label,
  onClick,
  children,
  danger,
  className,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  danger?: boolean;
  className?: string;
}): JSX.Element {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      data-cursor="action"
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded text-ink-dim transition-colors',
        danger ? 'hover:bg-sev-critical/20 hover:text-sev-critical' : 'hover:bg-white/[0.07] hover:text-ink',
        className,
      )}
    >
      {children}
    </button>
  );
}

function Thinking(): JSX.Element {
  return (
    <div className="flex items-center gap-2 py-0.5">
      <span className="vista-think-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="text-[12px] text-ink-faint">VISTA AI is thinking…</span>
    </div>
  );
}

/** The demo corpus uses paragraphs and **bold** runs, and nothing else. */
function renderBody(content: string): JSX.Element[] {
  return content.split('\n\n').map((para, i) => (
    <p key={i}>
      {para.split(/(\*\*[^*]+\*\*)/g).map((chunk, j) =>
        chunk.startsWith('**') && chunk.endsWith('**') ? (
          <strong key={j} className="font-semibold text-ink">
            {chunk.slice(2, -2)}
          </strong>
        ) : (
          <span key={j}>{chunk}</span>
        ),
      )}
    </p>
  ));
}
