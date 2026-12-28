/* Accepted risks and false alarms: which lists and numbers they leave. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findAttackPaths } from '../src/lib/attackPaths';
import { emptyFilter, facetCounts, matches, stateOf } from '../src/lib/findings';
import { lastDay } from '../src/lib/format';
import { isOpen, isReal, prioritize } from '../src/lib/priority';
import { groupFixes, simulate } from '../src/lib/simulate';
import type { Decision } from '../src/lib/types';
import { finding } from './fixtures';

const decision = (kind: Decision['kind']): Decision => ({
  id: 'd', kind, reason: 'R', decided_by: 'A', decided_at: null, expires_at: kind === 'accepted' ? new Date(2027, 0, 28).toISOString() : null, severity: 'high', ended_at: null, ended_by: null, end_reason: null,
});
const accepted = (id: string, patch = {}) => finding({ id, title: id, decision: decision('accepted'), ...patch });
const wrong = (id: string, patch = {}) => finding({ id, title: id, decision: decision('false_alarm'), ...patch });

test('an accepted risk is still real; a false alarm is not', () => {
  assert.deepEqual([isReal(accepted('a')), isOpen(accepted('a'))], [true, false]);
  assert.deepEqual([isReal(wrong('a')), isOpen(wrong('a'))], [false, false]);
  assert.equal(prioritize(wrong('a')).score, 0);
  assert.equal(prioritize(accepted('a')).score, prioritize(finding()).score);
});

test('the simulator does not offer them, and only a false alarm leaves the score', () => {
  const list = [finding({ id: 'x', title: 'x' }), accepted('a'), wrong('w')];
  const fixes = groupFixes(list);
  assert.deepEqual(fixes.map((f) => f.title), ['x']);
  const now = simulate(list, [], []);
  assert.deepEqual([now.scores[0].before, now.open], [50, 1]);
  const after = simulate(list, [], fixes);
  assert.deepEqual([after.scores[0].after, after.cleared, after.after.P2 + after.after.P1], [75, 1, 0]);
});

test('an accepted risk stays on an attack path, and the other step is the one to fix', () => {
  const xss = { cwe_ids: ['CWE-79'], severity: 'high' as const };
  const cookie = finding({ id: 'c', title: 'c', cwe_ids: ['CWE-1004'], severity: 'low' });
  const path = findAttackPaths([accepted('x', xss), cookie])[0];
  assert.deepEqual(path.breakWith?.map((g) => g.title), ['c']);
  assert.equal(findAttackPaths([wrong('x', xss), cookie]).length, 0);
});

test('the register shows them only when asked', () => {
  const list = [finding({ id: 'x' }), accepted('a'), wrong('w')];
  const shown = (...states: ReturnType<typeof stateOf>[]) => list.filter((f) => matches(f, { ...emptyFilter(), states: new Set(states) })).map((f) => f.id);
  assert.deepEqual([shown(), shown('accepted'), shown('accepted', 'false_alarm')], [['x'], ['a'], ['a', 'w']]);
  const counts = facetCounts(list);
  assert.deepEqual([counts.severities.get('high'), counts.states.get('accepted'), counts.states.get('false_alarm')], [1, 1, 1]);
  assert.equal(stateOf(accepted('a', { verify_status: 'FIXED' })), 'fixed');
});

test('the last day is the day before it ends', () => {
  assert.match(lastDay(decision('accepted'))!, /27/);
  assert.equal(lastDay(decision('false_alarm')), null);
});
