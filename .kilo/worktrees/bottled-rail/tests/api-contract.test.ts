/* ────────────────────────────────────────────────────────────────────
 * API contract tests — service layer.
 *
 * These exercise the same service functions the screens call, through the
 * single transport boundary in src/services/http.ts. In this build the
 * transport is the bundled demo dataset (VISTA_MODE = 'demo'); the tests
 * assert the contract the Flask backend has to honour — endpoint paths,
 * envelope shape, filtering, lookups and state transitions — so the same
 * suite can be pointed at the live server once it is connected.
 *
 * Run:  npx tsx --test tests/api-contract.test.ts
 * ──────────────────────────────────────────────────────────────────── */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { ENDPOINTS, VISTA_MODE, resolve } from '../src/services/http';
import * as vulnerabilities from '../src/services/vulnerabilities.service';
import * as assets from '../src/services/assets.service';
import * as scans from '../src/services/scans.service';
import * as remediation from '../src/services/remediation.service';
import { snapshot as dashboard } from '../src/services/dashboard.service';
import { buildInsights, meanTimeToRemediate } from '../src/services/insights.service';
import { buildNotifications } from '../src/services/notifications.service';

describe('transport envelope', () => {
  test('every endpoint path is rooted at /api/', () => {
    const paths: string[] = [];
    const walk = (node: unknown): void => {
      if (typeof node === 'string') paths.push(node);
      else if (typeof node === 'function') paths.push((node as (...a: string[]) => string)('x', 'y'));
      else if (node && typeof node === 'object') Object.values(node).forEach(walk);
    };
    walk(ENDPOINTS);
    assert.ok(paths.length > 40, `expected the full contract, found ${paths.length}`);
    for (const path of paths) assert.match(path, /^\/api\//, path);
  });

  test('responses carry data plus provenance metadata', async () => {
    const res = await resolve('/api/probe', () => ({ ok: true }));
    assert.deepEqual(res.data, { ok: true });
    assert.equal(res.meta.demo, VISTA_MODE === 'demo');
    assert.ok(res.meta.latencyMs >= 0);
    assert.ok(!Number.isNaN(Date.parse(res.meta.requestedAt)));
  });

  test('an aborted request rejects with AbortError', async () => {
    const controller = new AbortController();
    const pending = resolve('/api/probe', 1, controller.signal);
    controller.abort();
    await assert.rejects(pending, { name: 'AbortError' });
  });
});

describe('GET /api/vulnerabilities', () => {
  test('returns every finding with no filter', async () => {
    const { data } = await vulnerabilities.list();
    assert.ok(data.length >= 20);
  });

  test('filters by severity', async () => {
    const { data } = await vulnerabilities.list({ severities: ['critical'] });
    assert.ok(data.length > 0);
    assert.ok(data.every((f) => f.severity === 'critical'));
  });

  test('filters by minimum CVSS', async () => {
    const { data } = await vulnerabilities.list({ minCvss: 9 });
    assert.ok(data.every((f) => f.cvss >= 9));
  });

  test('GET /:id returns the finding, and null for an unknown id', async () => {
    assert.equal((await vulnerabilities.get('fnd-1002')).data?.reference, 'VF-1002');
    assert.equal((await vulnerabilities.get('does-not-exist')).data, null);
  });

  test('PATCH /:id/status persists the transition', async () => {
    const { data } = await vulnerabilities.setStatus('fnd-1003', 'in-remediation');
    assert.equal(data?.status, 'in-remediation');
    assert.equal((await vulnerabilities.get('fnd-1003')).data?.status, 'in-remediation');
  });
});

describe('assets, scans and remediation', () => {
  test('GET /api/assets returns the registered inventory', async () => {
    const { data } = await assets.list();
    assert.ok(data.length > 0);
    assert.ok(data.every((a) => typeof a.authorized === 'boolean'));
  });

  test('GET /api/scans/:id resolves a known scan', async () => {
    const { data } = await scans.get('scn-000124');
    assert.equal(data?.reference, 'VS-000124');
  });

  test('remediation approve records the approver', async () => {
    const { data: queue } = await remediation.list();
    const pending = queue.find((r) => r.status === 'pending-approval');
    assert.ok(pending, 'the dataset should hold a remediation awaiting approval');
    const { data } = await remediation.approve(pending.id, 'test-approver');
    assert.equal(data?.approvedBy, 'test-approver');
  });
});

describe('derived intelligence', () => {
  test('dashboard MTTR matches the measured value', async () => {
    const { data } = await dashboard();
    assert.equal(data.meanTimeToRemediateHours, meanTimeToRemediate()?.hours);
  });

  test('every insight states the basis it was computed from', () => {
    for (const insight of buildInsights()) assert.ok(insight.basis.length > 10, insight.id);
  });

  test('notifications link to real routes and are ordered by urgency', () => {
    const items = buildNotifications();
    const rank = { bad: 0, warn: 1, accent: 2, neutral: 3 } as const;
    for (let i = 1; i < items.length; i += 1) assert.ok(rank[items[i - 1].tone] <= rank[items[i].tone]);
    for (const n of items) assert.match(n.to, /^\/(vulnerabilities|remediation|verification|scans|assets)/);
  });
});
