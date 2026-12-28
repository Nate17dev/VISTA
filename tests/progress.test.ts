import test from 'node:test';
import assert from 'node:assert/strict';
import { changeText, daysText, trendTone } from '../src/lib/progress';

test('a score change is shown with its direction, and under one point is no trend', () => {
  assert.deepEqual([{ then: 40, now: 55.5 }, { then: 55, now: 40 }, { then: 50, now: 50.4 }, null].map((c) => [changeText(c), trendTone(c)]),
    [['+15.5', 'ok'], ['-15', 'bad'], ['+0.4', 'none'], ['-', 'none']]);
});

test('fix times read as days', () => {
  assert.deepEqual([null, 0.2, 1.2, 30].map(daysText), ['-', 'under 1 day', '1 day', '30 days']);
});
