/* ────────────────────────────────────────────────────────────────────
 * The shared query cache.
 *
 * After a change (drafting a remediation plan, approving it) a screen
 * refreshes the affected queries. That refresh must reflect the change:
 * it may not reuse a request that began before the change, and an older
 * response may never overwrite a newer one.
 * ──────────────────────────────────────────────────────────────────── */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { invalidate, load, peek, register, watch } from '../src/lib/query';

/** A fetcher whose responses the test releases by hand, in any order. */
function controlled<T>() {
  const pending: Array<(v: T) => void> = [];
  return {
    fetcher: () => new Promise<T>((resolve) => pending.push(resolve)),
    calls: () => pending.length,
    answer: (i: number, v: T) => pending[i]!(v),
  };
}

let n = 0;
const key = (): string => `/api/test/${++n}`;

describe('query cache', { timeout: 2000 }, () => {
  test('routine loads share one request', async () => {
    const k = key();
    const f = controlled<string>();
    register(k, f.fetcher);
    const a = load(k);
    const b = load(k);
    assert.equal(f.calls(), 1);
    f.answer(0, 'x');
    await Promise.all([a, b]);
    assert.equal(peek(k)?.data, 'x');
  });

  test('a refresh after a change does not reuse a request from before it', async () => {
    const k = key();
    const f = controlled<string>();
    register(k, f.fetcher);
    const before = load(k); // e.g. the screen's own load, still in flight
    const after = load(k, true); // the refresh that follows the change
    assert.equal(f.calls(), 2);
    f.answer(1, 'plan drafted');
    await after;
    assert.equal(peek(k)?.data, 'plan drafted');
    // the older response arrives last and must not overwrite the newer one
    f.answer(0, 'no plan yet');
    await before;
    assert.equal(peek(k)?.data, 'plan drafted');
  });

  test('a superseded request settles only once the newest result is in', async () => {
    const k = key();
    const f = controlled<string>();
    register(k, f.fetcher);
    let beforeDone = false;
    const before = load(k).then(() => (beforeDone = true));
    const after = load(k, true);
    f.answer(0, 'old');
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(beforeDone, false);
    assert.equal(peek(k)?.data, undefined);
    f.answer(1, 'new');
    await Promise.all([before, after]);
    assert.equal(peek(k)?.data, 'new');
  });

  test('invalidate refetches watched keys even while a request is in flight', async () => {
    const k = key();
    const f = controlled<string>();
    register(k, f.fetcher);
    const stop = watch(k, () => undefined);
    void load(k);
    const refreshed = invalidate(k);
    assert.equal(f.calls(), 2);
    f.answer(1, 'fresh');
    f.answer(0, 'stale');
    await refreshed;
    assert.equal(peek(k)?.data, 'fresh');
    stop();
  });

  test('a failed newest request keeps the error, not an older success', async () => {
    const k = key();
    let call = 0;
    let releaseOld: (v: string) => void = () => undefined;
    register(k, () => (++call === 1 ? new Promise<string>((r) => (releaseOld = r)) : Promise.reject(new Error('backend down'))));
    const before = load(k);
    await load(k, true);
    releaseOld('stale');
    await before;
    assert.equal(peek(k)?.data, undefined);
    assert.match(String(peek(k)?.error), /backend down/);
  });
});
