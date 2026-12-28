import test from 'node:test';
import assert from 'node:assert/strict';
import { ticketOutcome } from '../src/lib/tickets';

test('a closed ticket counts as fixed only when the re-test says so', () => {
  const of = (state: 'open' | 'closed', v: Parameters<typeof ticketOutcome>[1]): string => ticketOutcome({ state }, v).text;
  assert.equal(of('open', 'FIXED'), 'Open');
  assert.equal(of('closed', 'FIXED'), 'Closed, fix confirmed');
  assert.equal(of('closed', 'STILL_DETECTED'), 'Closed, still detected');
  assert.equal(of('closed', 'UNVERIFIED'), 'Closed, not confirmed');
  assert.equal(of('closed', 'VERIFY_FAILED'), 'Closed, not confirmed');
  const pull = { state: 'closed', provider: 'pull' } as const;
  assert.equal(ticketOutcome({ ...pull, merged: false }, 'FIXED').text, 'Closed without merging');
  assert.equal(ticketOutcome({ ...pull, merged: true, waiting: true }, 'STILL_DETECTED').text, 'Merged, not in your folder yet');
  assert.equal(ticketOutcome({ ...pull, merged: true, waiting: false }, 'FIXED').text, 'Merged, fix confirmed');
});
