import { useCallback, useEffect, useRef, useState } from 'react';
import { chat, citationsFor } from '@/services/ai.service';
import type { AssistantContext } from '@/services/ai.service';
import type { ChatMessage } from '@/types';
import type { RobotExpression } from '@/components/robot/VistaRobot';

/**
 * Conversation state for the VISTA AI assistant.
 *
 * It lives above the panel so minimising or closing the window keeps the
 * thread — the robot is meant to read as one continuous companion, and losing
 * the conversation every time the panel closes would undercut that.
 *
 * The transport is the project's existing `ai.service.chat` generator: same
 * service the Intelligence screen uses, same corpus, same streaming.
 */
export interface AssistantChatState {
  messages: ChatMessage[];
  busy: boolean;
  /** True when the last exchange ended in failure and can be replayed. */
  canRetry: boolean;
  ask: (prompt: string) => Promise<void>;
  retry: () => Promise<void>;
  clear: () => void;
}

/** How long a reply may stream before the robot shifts to its analysing state. */
const ANALYZING_AFTER_MS = 2200;

export function useVistaAssistant(
  context: AssistantContext,
  onExpression: (expression: RobotExpression) => void,
): AssistantChatState {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const contextRef = useRef(context);
  contextRef.current = context;
  const expressionRef = useRef(onExpression);
  expressionRef.current = onExpression;
  /** Kept so a failed exchange can be replayed without retyping it. */
  const lastPromptRef = useRef('');
  const timers = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number): void => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
    },
    [],
  );

  const run = useCallback(
    async (prompt: string, replay: boolean): Promise<void> => {
      const text = prompt.trim();
      if (!text || busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      lastPromptRef.current = text;
      expressionRef.current('thinking');

      const stamp = Date.now();
      const replyId = `a-${stamp}`;
      setMessages((current) => {
        // A retry replaces the failed reply in place rather than restating the
        // question the user already asked.
        const base = replay
          ? current.filter((m) => !m.failed)
          : [...current, { id: `u-${stamp}`, role: 'user' as const, content: text, ts: new Date().toISOString() }];
        return [...base, { id: replyId, role: 'assistant' as const, content: '', ts: new Date().toISOString(), pending: true }];
      });

      // Screen context rides along so "explain this" resolves to something.
      const subject = contextRef.current.subject;
      const sent = subject && /\bthis\b/i.test(text) ? `${text} (on ${subject})` : text;

      // A long answer is a longer piece of work, and the robot says so.
      const startedAt = performance.now();
      let deepened = false;

      try {
        let accumulated = '';
        let started = false;
        for await (const token of chat(sent)) {
          accumulated += token;
          if (!started && accumulated.trim()) {
            started = true;
            expressionRef.current('typing');
          }
          if (!deepened && performance.now() - startedAt > ANALYZING_AFTER_MS) {
            deepened = true;
            expressionRef.current('analyzing');
          }
          setMessages((current) => current.map((m) => (m.id === replyId ? { ...m, content: accumulated } : m)));
        }
        setMessages((current) =>
          current.map((m) => (m.id === replyId ? { ...m, pending: false, citations: citationsFor(sent) } : m)),
        );
        expressionRef.current('success');
        later(() => expressionRef.current('idle'), 1600);
      } catch {
        setMessages((current) =>
          current.map((m) =>
            m.id === replyId
              ? {
                  ...m,
                  pending: false,
                  failed: true,
                  content:
                    'I could not reach the analysis service. Nothing was sent anywhere — retry below, or check the API endpoint in Settings.',
                }
              : m,
          ),
        );
        expressionRef.current('error');
        later(() => expressionRef.current('idle'), 2600);
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [later],
  );

  const ask = useCallback((prompt: string) => run(prompt, false), [run]);
  const retry = useCallback(() => run(lastPromptRef.current, true), [run]);

  const clear = useCallback(() => {
    lastPromptRef.current = '';
    setMessages([]);
  }, []);

  return { messages, busy, canRetry: messages.some((m) => m.failed), ask, retry, clear };
}
