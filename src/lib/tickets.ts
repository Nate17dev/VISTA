import type { Finding, Ticket } from './types';

/** What the re-test said after the ticket was closed: closing it proves nothing. */
export function ticketOutcome(t: Pick<Ticket, 'state'> & Partial<Pick<Ticket, 'provider' | 'merged' | 'waiting'>>, verify: Finding['verify_status']): { text: string; tone: 'ok' | 'warn' | 'bad' | 'neutral' } {
  if (t.state === 'open') return { text: 'Open', tone: 'neutral' };
  const done = t.merged ? 'Merged' : 'Closed';
  if (t.provider === 'pull' && !t.merged) return { text: 'Closed without merging', tone: 'neutral' };
  if (t.waiting) return { text: 'Merged, not in your folder yet', tone: 'warn' };
  if (verify === 'FIXED') return { text: `${done}, fix confirmed`, tone: 'ok' };
  if (verify === 'STILL_DETECTED') return { text: `${done}, still detected`, tone: 'bad' };
  if (verify === 'VERIFYING') return { text: `${done}, testing again`, tone: 'neutral' };
  return { text: `${done}, not confirmed`, tone: 'warn' };
}
