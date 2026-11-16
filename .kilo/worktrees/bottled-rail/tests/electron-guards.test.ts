/* ────────────────────────────────────────────────────────────────────
 * Desktop-shell guards.
 *
 * The renderer reaches the backend and the preference store only through
 * the main process. These tests pin what that boundary lets through.
 * ──────────────────────────────────────────────────────────────────── */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { isAllowedCall } from '../electron/backend';
import { sanitizePrefs } from '../electron/store';

describe('backend IPC allowlist', () => {
  const allowed: Array<[string, string]> = [
    ['GET', '/api/scans'],
    ['GET', '/api/scans/3f2b8c1e-0000-4000-8000-000000000000'],
    ['GET', '/api/scans/abc/findings'],
    ['POST', '/api/scans'],
    ['DELETE', '/api/scans/abc'],
    ['POST', '/api/scans/abc/report'],
    ['GET', '/api/assets'],
    ['POST', '/api/assets'],
    ['PUT', '/api/assets/abc/authorization'],
    ['GET', '/api/findings'],
    ['GET', '/api/findings?severity=critical,high'],
    ['POST', '/api/findings/abc/verify'],
    ['GET', '/api/tools/health'],
    ['GET', '/api/dashboard/summary'],
  ];
  for (const [method, path] of allowed) {
    test(`allows ${method} ${path}`, () => assert.ok(isAllowedCall(method, path)));
  }

  const refused: Array<[unknown, unknown]> = [
    ['DELETE', '/api/assets/abc'], // wrong verb for the path
    ['GET', '/api/scans/../../etc'], // traversal
    ['GET', '/api/scans/abc/report/download'], // binary, main-process only
    ['GET', 'http://example.com/api/scans'], // absolute URL
    ['GET', '/api/findings?severity=high&x=1'], // extra query
    ['PATCH', '/api/scans'],
    ['GET', '/api/unknown'],
    ['get', '/api/scans'], // exact verbs only
    [42, '/api/scans'],
    ['GET', null],
  ];
  for (const [method, path] of refused) {
    test(`refuses ${String(method)} ${String(path)}`, () => assert.equal(isAllowedCall(method, path), false));
  }
});

describe('preference sanitizer', () => {
  test('keeps valid fields', () => {
    assert.deepEqual(sanitizePrefs({ theme: 'light', motion: 'reduced', cursor: false }), {
      theme: 'light',
      motion: 'reduced',
      cursor: false,
    });
  });

  test('drops unknown keys, wrong types and window geometry', () => {
    assert.deepEqual(
      sanitizePrefs({ theme: 'neon', cursor: 'yes', window: { width: 1 }, __proto__: { polluted: true }, extra: 1 }),
      {},
    );
  });

  test('tolerates garbage input', () => {
    assert.deepEqual(sanitizePrefs(null), {});
    assert.deepEqual(sanitizePrefs('theme=dark'), {});
  });
});
