/**
 * A one-line channel for opening the VISTA AI assistant from anywhere.
 *
 * The command bar on the dashboard, the command palette and an empty state all
 * need to say "open the assistant and ask this". None of them should have to
 * know where the robot lives or hold a ref to it, and threading a callback
 * through the shell for one message would be worse than a tiny bus.
 */

export type AssistantRequest = { prompt?: string };

type Listener = (request: AssistantRequest) => void;

const listeners = new Set<Listener>();

/** Open the assistant, optionally with a question already asked. */
export function summonAssistant(request: AssistantRequest = {}): void {
  listeners.forEach((listener) => listener(request));
}

export function onAssistantSummon(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
