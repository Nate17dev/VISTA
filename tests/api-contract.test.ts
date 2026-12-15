/* What the renderer sends must be what the backend requires. Two of these
 * once drifted: scans were sent without confirm_authorized (every scan from
 * the UI was rejected) and approvals without acknowledge_warnings. */
import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

type Call = { method: string; path: string; body: unknown };
const calls: Call[] = [];
let reply: { ok: boolean; status: number; data: unknown; error: string | null } = { ok: true, status: 200, data: {}, error: null };

// A desktop bridge stand-in, installed before the API module reads it.
(globalThis as unknown as { window: unknown }).window = {
  vista: {
    backend: {
      request: async (method: string, path: string, body?: unknown) => {
        calls.push({ method, path, body });
        return reply;
      },
      saveReport: async () => ({ saved: true, error: null }),
      exportRemediation: async () => ({ saved: true, error: null }),
    },
  },
};

let api: typeof import('../src/lib/api').api;
let ApiError: typeof import('../src/lib/api').ApiError;

before(async () => {
  const mod = await import('../src/lib/api');
  api = mod.api;
  ApiError = mod.ApiError;
  assert.equal(mod.getMode(), 'live');
});

const last = (): Call => calls[calls.length - 1];

describe('request contracts', () => {
  test('a scan always carries the operator confirmation and the selected scanners', async () => {
    await api.startScan({ assetId: 'a1', scanners: ['nmap', 'zap'], options: { zap: { mode: 'baseline' } }, actor: 'Priya' });
    assert.equal(last().method, 'POST');
    assert.equal(last().path, '/api/scans');
    assert.deepEqual(last().body, { asset_id: 'a1', scanners: ['nmap', 'zap'], options: { zap: { mode: 'baseline' } }, confirm_authorized: true, actor: 'Priya' });
  });

  test('a URL target is sent only when given', async () => {
    await api.startScan({ assetId: 'a1', target: 'https://app.lab/', scanners: ['nuclei'] });
    assert.equal((last().body as { target: string }).target, 'https://app.lab/');
    await api.startScan({ assetId: 'a1', scanners: ['nuclei'] });
    assert.ok(!('target' in (last().body as object)));
  });

  test('approval confirms, names the approver and acknowledges warnings only when asked', async () => {
    await api.approve('r1', 'Sam');
    assert.deepEqual(last().body, { confirm: true, approved_by: 'Sam' });
    await api.approve('r1', 'Sam', true);
    assert.deepEqual(last().body, { confirm: true, approved_by: 'Sam', acknowledge_warnings: true });
  });

  test('marking applied confirms and names the operator; there is no execute call', async () => {
    await api.markApplied('r1', 'Sam');
    assert.deepEqual(last(), { method: 'POST', path: '/api/remediations/r1/applied', body: { confirm: true, applied_by: 'Sam' } });
    assert.ok(!('execute' in api));
  });

  test('a plan edit sends only the plan fields and the editor', async () => {
    await api.modifyRemediation('r1', { title: 'New' }, 'Priya');
    assert.deepEqual(last(), { method: 'PUT', path: '/api/remediations/r1', body: { plan: { title: 'New' }, modified_by: 'Priya' } });
  });

  test('report format travels in the query string', async () => {
    await api.generateReport('s1', 'csv');
    assert.equal(last().path, '/api/scans/s1/report?format=csv');
  });

  test('a scan schedule records the standing permission when created', async () => {
    const input = { name: 'Weekly', asset_id: 'a1', scanners: ['nmap' as const], cadence: 'weekly' as const, weekday: 6, hour: 1, actor: 'Priya' };
    await api.createScanSchedule(input);
    assert.deepEqual(last(), { method: 'POST', path: '/api/scans/schedules', body: { ...input, confirm_authorized: true } });
  });

  test('pausing a schedule needs no confirmation; resuming or changing what it scans sends one', async () => {
    await api.updateScanSchedule('s1', { enabled: false, actor: 'Priya' });
    assert.deepEqual(last(), { method: 'PUT', path: '/api/scans/schedules/s1', body: { enabled: false, actor: 'Priya' } });
    await api.updateScanSchedule('s1', { enabled: true, actor: 'Priya' }, true);
    assert.deepEqual(last().body, { enabled: true, actor: 'Priya', confirm_authorized: true });
    await api.runScanSchedule('s1', 'Priya');
    assert.deepEqual(last(), { method: 'POST', path: '/api/scans/schedules/s1/run', body: { actor: 'Priya' } });
  });

  test('a scheduled run that did not start reports why', async () => {
    reply = { ok: false, status: 409, data: { id: 's1', last_status: 'paused', error: 'Paused: the asset was removed.' }, error: null };
    await assert.rejects(api.runScanSchedule('s1'), (e: unknown) => e instanceof ApiError && e.status === 409 && e.message === 'Paused: the asset was removed.');
    reply = { ok: true, status: 200, data: {}, error: null };
  });

  test('backend errors keep their status, code and extra fields', async () => {
    reply = { ok: false, status: 400, data: { error: 'acknowledge them', warnings: [{ level: 'danger' }] }, error: null };
    await assert.rejects(api.approve('r1', 'Sam'), (e: unknown) => e instanceof ApiError && e.status === 400 && Array.isArray(e.data?.warnings));
    reply = { ok: true, status: 200, data: {}, error: null };
  });
});
