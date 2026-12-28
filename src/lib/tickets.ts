import type { Finding, Ticket } from './types';

/** What the re-test said after the ticket was closed: closing it proves nothing. */
export function ticketOutcome(t: Pick<Ticket, 'state'>, verify: Finding['verify_status']): { text: string; tone: 'ok' | 'warn' | 'bad' | 'neutral' } {
  if (t.state === 'open') return { text: 'Open', tone: 'neutral' };
  if (verify === 'FIXED') return { text: 'Closed, fix confirmed', tone: 'ok' };
  if (verify === 'STILL_DETECTED') return { text: 'Closed, still detected', tone: 'bad' };
  if (verify === 'VERIFYING') return { text: 'Closed, testing again', tone: 'neutral' };
  return { text: 'Closed, not confirmed', tone: 'warn' };
}
