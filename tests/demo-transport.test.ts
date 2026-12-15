/* Data modes. Without the backend VISTA is offline and shows nothing; the
 * sample workspace is only used once the operator opens it, and even then it
 * is read-only and never simulates AI output. */
import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

import { api, ApiError, getMode, isOffline, setMode } from '../src/lib/api';
import { demoCounts } from '../src/demo/adapter';

describe('offline by default', () => {
  test('outside the desktop app the renderer is offline - not on sample data', () => {
    assert.equal(getMode(), 'offline');
  });

  test('every call fails with the reason, and nothing is invented', async () => {
    for (const call of [() => api.scans(), () => api.findings(), () => api.summary(), () => api.analyze('x'), () => api.activity()]) {
      await assert.rejects(call(), (e: unknown) => isOffline(e) && e instanceof ApiError && e.status === 503);
    }
  });

  test('saving a report or exporting a plan needs the live backend', async () => {
    await assert.rejects(api.saveReport('abc', 'pdf'), ApiError);
    await assert.rejects(api.exportRemediation('abc', 'md'), ApiError);
  });
});

describe('sample workspace (opened by the operator)', () => {
  before(() => setMode('demo'));

  test('scan schedules are illustrative, on sample assets, and read-only', async () => {
    const list = await api.scanSchedules();
    assert.equal(list.catch_up_hours, 2);
    const assets = await api.assets();
    for (const s of list.schedules) assert.ok(assets.some((a) => a.id === s.asset_id && a.host === s.target));
    assert.ok(list.schedules.some((s) => !s.enabled && s.last_status === 'paused'));
    await assert.rejects(api.runScanSchedule(list.schedules[0].id), ApiError);
    await assert.rejects(api.createScanSchedule({ name: 'x', asset_id: assets[0].id, scanners: ['nmap'], cadence: 'daily', weekday: null, hour: 1 }), ApiError);
  });

  test('reads return backend-shaped records', async () => {
    assert.equal(getMode(), 'demo');
    const scans = await api.scans();
    const findings = await api.findings();
    assert.equal(scans.length, demoCounts.scans);
    assert.equal(findings.length, demoCounts.findings);
    for (const f of findings) {
      assert.ok(['critical', 'high', 'medium', 'low', 'info', 'unclassified'].includes(f.severity));
      assert.ok(Array.isArray(f.sources) && Array.isArray(f.cve_ids) && Array.isArray(f.cwe_ids) && Array.isArray(f.tags));
      assert.ok(f.cvss_score === null || (f.cvss_score >= 0 && f.cvss_score <= 10));
      assert.equal(f.ai_cvss_score, null);
    }
    for (const s of scans) assert.ok(Array.isArray(s.scanners) && Array.isArray(s.jobs) && typeof s.requested_target === 'string');
    const scan = scans.find((s) => s.finding_count > 0)!;
    const own = await api.scanFindings(scan.id);
    assert.equal(own.length, scan.finding_count);
    assert.ok(own.every((f) => f.scan_id === scan.id));
  });

  test('single-record lookups work', async () => {
    const all = await api.findings();
    const one = await api.finding(all[0].id);
    assert.equal(one.id, all[0].id);
    await assert.rejects(api.finding('missing'), (e: unknown) => e instanceof ApiError && e.status === 404);
  });

  test('not-yet-generated resources resolve to null', async () => {
    const [f] = await api.findings();
    assert.equal(await api.analysis(f.id), null);
    assert.equal(await api.remediationFor(f.id), null);
  });

  test('every AI call reports AI as unavailable - nothing is simulated', async () => {
    const [f] = await api.findings();
    for (const call of [
      () => api.analyze(f.id),
      () => api.proposeRemediation(f.id),
      () => api.chat([{ role: 'user', content: 'hi' }]),
      () => api.aiConfig(),
      () => api.testAi(),
    ]) {
      await assert.rejects(call(), (e: unknown) => e instanceof ApiError && e.aiUnavailable && e.status === 503);
    }
  });

  test('there is no machine behind sample data: no scanners, settings or logs', async () => {
    assert.deepEqual((await api.scanners()).scanners, []);
    await assert.rejects(api.scannerSettings(), ApiError);
    await assert.rejects(api.logs(), ApiError);
    await assert.rejects(api.database(), ApiError);
  });

  test('writes are refused', async () => {
    const [scan] = await api.scans();
    await assert.rejects(api.startScan({ assetId: 'a1', scanners: ['nmap'] }), (e: unknown) => e instanceof ApiError && e.status === 503 && !e.aiUnavailable);
    await assert.rejects(api.cancelScan(scan.id), ApiError);
    await assert.rejects(api.createAsset({ host: 'x', environment: 'lab', authorized: false }), ApiError);
    await assert.rejects(api.modifyRemediation('r1', { title: 'x' }, 'sam'), ApiError);
    await assert.rejects(api.saveSecuritySettings(['10.0.0.0/24']), ApiError);
  });

  test('activity is derived from the scans and newest first', async () => {
    const events = await api.activity(50);
    assert.ok(events.length > 0);
    const ts = events.map((e) => e.ts ?? '');
    assert.deepEqual(ts, [...ts].sort().reverse());
  });
});
