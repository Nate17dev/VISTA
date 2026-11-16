import type { AIAnalysis, ChatMessage } from '@/types';
import { MOCK_AI_ANALYSES, AI_CANNED_REPLIES, AI_FALLBACK_REPLY, AI_SUGGESTED_PROMPTS, AI_MODEL } from './mock/ai';
import { buildInsights, meanTimeToRemediate, MTTR_TARGET_HOURS } from './insights.service';
import { ENDPOINTS, resolve, sleep } from './http';

export { AI_SUGGESTED_PROMPTS, AI_MODEL };

export const analysisFor = (findingId: string) =>
  resolve(ENDPOINTS.ai.analysis(findingId), () => MOCK_AI_ANALYSES.find((a) => a.findingId === findingId) ?? null);

export const allAnalyses = (): AIAnalysis[] => MOCK_AI_ANALYSES;

export const summary = () =>
  resolve(ENDPOINTS.ai.summary, {
    headline: '3 critical findings require immediate attention.',
    detail:
      'Two of the three sit on the Customer Identity Service and describe one path rather than three separate problems: the administration console is reachable without authentication, the token endpoint has no lockout, and refresh tokens stay valid for thirty days. The third is an unsafe deserialization path on the payments export endpoint, which needs a code change and a release window.',
    generatedAt: new Date().toISOString(),
    model: AI_MODEL,
    confidence: 0.84,
  });

/**
 * Demo assistant. Streams a canned reply chosen by keyword so the chat
 * interaction is exercised end to end; a real deployment posts to
 * /api/ai/chat and streams the response instead.
 */
export async function* chat(prompt: string): AsyncGenerator<string, void, void> {
  await sleep(420);
  // A posture summary is composed from the same derived figures the
  // dashboard shows, so the assistant can never quote a number the screen
  // behind it contradicts.
  const text = POSTURE_PROMPT.test(prompt)
    ? postureSummary()
    : (AI_CANNED_REPLIES.find((r) => r.match.test(prompt))?.reply ?? AI_FALLBACK_REPLY);
  const tokens = text.split(/(\s+)/);
  for (const token of tokens) {
    await sleep(Math.random() * 18 + 6);
    yield token;
  }
}

const POSTURE_PROMPT = /posture|overall|summar[iy]|how are we/i;

function postureSummary(): string {
  const byId = new Map(buildInsights().map((i) => [i.id, i]));
  const mttr = meanTimeToRemediate();
  const parts: string[] = ['Here is where the workspace stands, computed from the records in it rather than recalled.'];

  const concentration = byId.get('concentration');
  if (concentration) parts.push(`**Concentration.** ${concentration.body}`);

  const chain = byId.get('chain');
  if (chain) parts.push(`**Correlation.** ${chain.body}`);

  if (mttr) {
    const verdict =
      mttr.hours > MTTR_TARGET_HOURS
        ? `${mttr.hours - MTTR_TARGET_HOURS} hours over target, so remediation is not yet keeping pace with intake`
        : 'inside the target, so the process is keeping up with intake';
    parts.push(
      `**Throughput.** Mean time to remediate is ${mttr.hours} hours across ${mttr.samples} applied fix${mttr.samples === 1 ? '' : 'es'}, against the ${MTTR_TARGET_HOURS}-hour target for critical findings — ${verdict}.`,
    );
  }

  const debt = byId.get('verification-debt');
  if (debt) parts.push(`**Verification.** ${debt.body}`);

  parts.push('Each figure matches an insight card on the dashboard, where the basis it was computed from is one hover away.');
  return parts.join('\n\n');
}

export function citationsFor(prompt: string): ChatMessage['citations'] {
  return AI_CANNED_REPLIES.find((r) => r.match.test(prompt))?.citations;
}

/* ────────────────────────────────────────────────────────────────────
 * VISTA AI assistant
 *
 * The floating assistant talks to the same service as the Intelligence
 * screen — same transport, same canned corpus, same streaming. It adds
 * only the framing: quick actions, and a note about which screen the
 * question was asked from, so "explain this" means something.
 * ──────────────────────────────────────────────────────────────────── */

export interface QuickAction {
  id: string;
  label: string;
  /** What is actually sent to the model. */
  prompt: string;
}

/** Screen context, derived from the route by the assistant. */
export interface AssistantContext {
  label: string;
  /** Appended to a prompt so "explain this" resolves to something concrete. */
  subject: string | null;
}

export const ASSISTANT_GREETING = ["Hello, I'm VISTA AI.", 'How can I help you today?'];

export function quickActionsFor(context: AssistantContext): QuickAction[] {
  const subject = context.subject;
  return [
    {
      id: 'analyze',
      label: 'Analyze data',
      prompt: 'Analyze the current findings and tell me where the risk concentrates.',
    },
    {
      id: 'explain',
      label: 'Explain this',
      prompt: subject ? `Explain ${subject}.` : 'Explain the highest-severity finding in plain terms.',
    },
    {
      id: 'report',
      label: 'Generate report',
      prompt: 'Which report should I generate, and what goes in it?',
    },
    {
      id: 'summarize',
      label: 'Summarize',
      prompt: 'Summarize the overall security posture.',
    },
    {
      id: 'search',
      label: 'Search',
      prompt: 'Find the findings that matter most right now.',
    },
    { id: 'help', label: 'Help', prompt: 'What can you do?' },
  ];
}
