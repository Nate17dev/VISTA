import { AiProviderName } from '@/components/AiProviderName';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, RotateCcw, X } from 'lucide-react';
import { RichText } from '@/components/RichText';
import { api, ApiError } from '@/lib/api';
import { cn } from '@/lib/format';
import { AiUnavailable, IconButton } from '@/ui';
import { navItemFor } from './nav';

/* ────────────────────────────────────────────────────────────────────
 * The VISTA assistant. A docked robot (it no longer flies over content)
 * whose chat is answered by the configured AI model through the backend,
 * grounded in this workspace's scans and findings. If AI is unavailable
 * the panel says so - it never falls back to canned answers.
 * ──────────────────────────────────────────────────────────────────── */

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  'Summarize my security posture',
  'What should I fix first, and why?',
  'Explain the most severe open finding',
  'Which target carries the most risk?',
];

// The IPC body limit is 16 KB: send a bounded, recent slice of the conversation.
const HISTORY = 10;
const MAX_CHARS = 1200;

export function Assistant({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }): JSX.Element {
  const { pathname } = useLocation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [messages, pending, error]);

  useEffect(() => {
    if (open) window.setTimeout(() => input.current?.focus(), 60);
  }, [open]);

  const send = async (text: string): Promise<void> => {
    const content = text.trim();
    if (!content || pending) return;
    const next: Message[] = [...messages, { role: 'user', content }];
    setMessages(next);
    setDraft('');
    setError(null);
    setPending(true);
    try {
      const outgoing = next.slice(-HISTORY).map((m) => ({ ...m, content: m.content.slice(0, MAX_CHARS) }));
      const reply = await api.chat(outgoing, navItemFor(pathname)?.label);
      setMessages((m) => [...m, { role: 'assistant', content: reply.local_because ? `${reply.reply}\n\n_Answered by the model on this computer. ${reply.local_because}_` : reply.reply }]);
    } catch (err) {
      setError(err);
      // Keep the question so the operator can retry once AI is available.
    } finally {
      setPending(false);
    }
  };

  const retry = (): void => {
    const last = messages[messages.length - 1];
    if (last?.role !== 'user') return;
    setMessages((m) => m.slice(0, -1));
    void send(last.content);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            aria-label="AI analyst"
            className="fixed bottom-6 right-3 z-dock flex h-[560px] max-h-[calc(100vh-80px)] w-[min(400px,calc(100vw-24px))] sm:right-6 flex-col overflow-hidden rounded-2xl border border-ai/25 bg-panel/95 shadow-pop backdrop-blur-md"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            style={{ transformOrigin: 'bottom right' }}
          >
            <header className="flex items-center gap-3 border-b border-line px-4 py-3">
              <RobotFace size={30} thinking={pending} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-ink">AI Analyst</p>
                <p className="truncate text-2xs text-ink-faint"><AiProviderName /> · answers from your scans and findings</p>
              </div>
              {messages.length > 0 && (
                <IconButton
                  label="New conversation"
                  onClick={() => {
                    setMessages([]);
                    setError(null);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </IconButton>
              )}
              <IconButton label="Close assistant" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4" />
              </IconButton>
            </header>

            <div ref={list} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.length === 0 && !error && (
                <div className="pt-4">
                  <p className="text-[13px] leading-relaxed text-ink-muted">
                    Ask about your scans, findings and remediation. Answers are generated from the data in this workspace and can be wrong - check anything you act on.
                  </p>
                  <div className="mt-4 grid gap-2">
                    {SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        onClick={() => void send(s)}
                        className="rounded-lg border border-line-strong bg-raised/60 px-3 py-2 text-left text-xs text-ink-muted transition-colors hover:border-ai/40 hover:text-ink"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  <div
                    className={cn(
                      'max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed',
                      m.role === 'user' ? 'rounded-br-md bg-accent/15 text-ink' : 'rounded-bl-md border border-line bg-raised/70 text-ink-muted',
                    )}
                  >
                    {m.role === 'assistant' ? <RichText text={m.content} /> : m.content}
                  </div>
                </motion.div>
              ))}
              {pending && (
                <div className="flex items-center gap-2 text-xs text-ai-soft">
                  <span className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-ai"
                        animate={{ opacity: [0.3, 1, 0.3] }}
                        transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </span>
                  Thinking…
                </div>
              )}
              {error !== null && (
                <AiUnavailable
                  error={error instanceof ApiError ? error : new ApiError(0, 'The assistant could not answer')}
                  onRetry={retry}
                />
              )}
            </div>

            <form
              className="border-t border-line p-3"
              onSubmit={(e) => {
                e.preventDefault();
                void send(draft);
              }}
            >
              <div className="flex items-end gap-2 rounded-xl border border-line-strong bg-canvas/70 p-1.5 focus-within:border-ai/50">
                <textarea
                  ref={input}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value.slice(0, MAX_CHARS))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void send(draft);
                    }
                  }}
                  rows={1}
                  placeholder="Ask VISTA…"
                  className="max-h-28 min-h-[32px] flex-1 resize-none bg-transparent px-2 py-1.5 text-[13px] text-ink outline-none placeholder:text-ink-faint"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || pending}
                  aria-label="Send"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-ai text-canvas transition-opacity disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating launcher (also Ctrl+J or the command palette). */}
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            onClick={() => onOpenChange(true)}
            aria-label="Open AI analyst (Ctrl+J)"
            title="Ask the AI analyst · Ctrl+J"
            className="group isolate fixed bottom-6 right-6 z-dock flex h-14 items-center gap-0 rounded-full bg-panel pl-[7px] pr-[7px] shadow-pop ring-1 ring-ai/30 transition-[padding,gap] duration-300 hover:gap-2 hover:pr-5"
            initial={{ opacity: 0, scale: 0.6, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.6, y: 20 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
          >
            {/* a turning gradient halo and a soft ping */}
            <span className="pointer-events-none absolute -inset-[3px] -z-10 rounded-full bg-[conic-gradient(from_var(--border-angle),rgb(var(--c-ai)),rgb(var(--c-viz)),rgb(var(--c-ai)))] opacity-70 blur-[6px] [animation:vista-border_5s_linear_infinite]" aria-hidden />
            <span className="pointer-events-none absolute inset-0 -z-10 animate-ping2 rounded-full bg-ai/25" aria-hidden />
            <span className="float-soft flex h-[42px] w-[42px] items-center justify-center rounded-full bg-gradient-to-br from-ai/25 to-[rgb(var(--c-viz)/0.2)]">
              <RobotFace size={30} />
            </span>
            <span className="flex max-w-0 items-center gap-2 overflow-hidden whitespace-nowrap text-[13px] font-semibold text-ink opacity-0 transition-all duration-300 group-hover:max-w-[220px] group-hover:opacity-100">
              Ask AI analyst
              <kbd className="rounded border border-line-strong bg-raised px-1.5 font-code text-[10px] font-normal text-ink-muted" aria-hidden>
                Ctrl J
              </kbd>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}

/** The robot's face. The eyes follow the pointer; it blinks, and scans while thinking. */
export function RobotFace({ size = 36, thinking = false }: { size?: number; thinking?: boolean }): JSX.Element {
  const reduced = useReducedMotion();
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const onMove = (e: PointerEvent): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.max(1, Math.hypot(dx, dy));
        const reach = Math.min(1, d / 300);
        setLook({ x: (dx / d) * 2.2 * reach, y: (dy / d) * 1.6 * reach });
      });
    };
    window.addEventListener('pointermove', onMove);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    let timer = 0;
    const schedule = (): void => {
      timer = window.setTimeout(() => {
        setBlink(true);
        window.setTimeout(() => setBlink(false), 130);
        schedule();
      }, 2800 + Math.random() * 3200);
    };
    schedule();
    return () => window.clearTimeout(timer);
  }, [reduced]);

  const eyeH = blink ? 0.6 : 4.2;
  const scanX = thinking && !reduced ? [-2.4, 2.4, -2.4] : undefined;

  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <line x1="16" y1="3.5" x2="16" y2="7" stroke="rgb(var(--c-ai))" strokeWidth="1.4" strokeLinecap="round" />
      <motion.circle cx="16" cy="3" r="1.6" fill="rgb(var(--c-ai-soft))" animate={thinking && !reduced ? { opacity: [1, 0.3, 1] } : { opacity: 1 }} transition={{ duration: 0.9, repeat: Infinity }} />
      <rect x="5" y="7" width="22" height="18" rx="6.5" fill="rgb(var(--c-panel))" stroke="rgb(var(--c-ai))" strokeOpacity="0.55" strokeWidth="1.2" />
      <rect x="8" y="11" width="16" height="10" rx="4" fill="rgb(var(--c-canvas))" />
      <motion.g animate={scanX ? { x: scanX } : { x: look.x, y: look.y }} transition={scanX ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' } : { type: 'spring', stiffness: 260, damping: 20 }}>
        <rect x="11.2" y={16 - eyeH / 2} width="3" height={eyeH} rx="1.5" fill="rgb(var(--c-accent-soft))" />
        <rect x="17.8" y={16 - eyeH / 2} width="3" height={eyeH} rx="1.5" fill="rgb(var(--c-accent-soft))" />
      </motion.g>
      <rect x="3" y="13" width="2" height="6" rx="1" fill="rgb(var(--c-ai))" fillOpacity="0.6" />
      <rect x="27" y="13" width="2" height="6" rx="1" fill="rgb(var(--c-ai))" fillOpacity="0.6" />
    </svg>
  );
}
