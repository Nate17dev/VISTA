/* ────────────────────────────────────────────────────────────────────
 * Desktop-shell guards.
 *
 * The renderer reaches the backend and the preference store only through
 * the main process. These tests pin what that boundary lets through.
 * ──────────────────────────────────────────────────────────────────── */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { isAllowedCall, maxBodyFor, timeoutFor } from '../electron/backend';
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
    ['POST', '/api/decisions'],
    ['POST', '/api/decisions/withdraw'],
    ['GET', '/api/threats'],
    ['PUT', '/api/threats/settings'],
    ['GET', '/api/progress?weeks=12'],
    ['PUT', '/api/progress/limits'],
    ['GET', '/api/backups'],
    ['POST', '/api/backups'],
    ['PUT', '/api/backups'],
    ['PUT', '/api/backups/password'],
    ['DELETE', '/api/backups/password'],
    ['POST', '/api/backups/prepare'],
    ['POST', '/api/tickets'],
    ['POST', '/api/tickets/draft'],
    ['POST', '/api/pulls'],
    ['POST', '/api/pulls/suggest'],
    ['POST', '/api/pulls/prepare'],
    ['POST', '/api/tickets/3f2504e0-4f89-41d3-9a0c-0305e82c3301/check'],
    ['GET', '/api/settings/tickets'],
    ['PUT', '/api/settings/tickets'],
    ['POST', '/api/settings/tickets/check'],
    ['GET', '/api/tools/health'],
    ['GET', '/api/dashboard/summary'],
    ['GET', '/api/ai/config'],
    ['PUT', '/api/ai/config'],
    ['POST', '/api/ai/test'],
    ['POST', '/api/ai/chat'],
    ['GET', '/api/findings/abc/analysis'],
    ['POST', '/api/findings/abc/analysis'],
    ['GET', '/api/findings/abc/remediation'],
    ['POST', '/api/findings/abc/remediation'],
    ['GET', '/api/remediations'],
    ['GET', '/api/remediations/abc'],
    ['POST', '/api/remediations/abc/approve'],
    ['POST', '/api/remediations/abc/reject'],
    ['POST', '/api/remediations/abc/applied'],
    ['GET', '/api/activity'],
    ['GET', '/api/activity?limit=200'],
    ['GET', '/api/activity?limit=50&kind=scan'],
    ['GET', '/api/activity?kind=ai'],
    ['GET', '/api/activity?kind=scan&limit=5'], // any order
    // scanners, settings, system
    ['GET', '/api/scanners'],
    ['GET', '/api/scanners?refresh=1'],
    ['GET', '/api/scanners/nuclei'],
    ['GET', '/api/scanners/nikto?refresh=1'],
    ['POST', '/api/scanners/nmap/diagnostics'],
    ['POST', '/api/scanners/nuclei/templates/update'],
    ['GET', '/api/settings/scanners'],
    ['PUT', '/api/settings/security'],
    ['GET', '/api/system/database'],
    ['GET', '/api/system/logs?lines=200'],
    ['DELETE', '/api/scans/jobs/3f2b8c1e-0000-4000-8000-000000000000'],
    ['POST', '/api/scans/abc/report?format=csv'],
    ['POST', '/api/scans/abc/report'],
    // findings: filters, sorting, pagination
    ['GET', '/api/findings?limit=50&offset=100&sort=cvss&order=desc'],
    ['GET', '/api/findings?scanner=nuclei,nikto&severity=unclassified&min_cvss=7.5'],
    ['GET', '/api/findings?cvss=unavailable&cve=CVE-2021-41773&target=10.0.0.5&scan_id=abc'],
    ['GET', '/api/findings?q=weak%20tls%20%26%20ssl&status=FIXED,STILL_DETECTED'],
    // OWASP ZAP and the human edit of a proposed plan
    ['GET', '/api/scanners/zap'],
    ['GET', '/api/scanners/trivy'],
    ['POST', '/api/scanners/trivy/diagnostics'],
    ['GET', '/api/scanners/zap?refresh=1'],
    ['POST', '/api/scanners/zap/diagnostics'],
    ['GET', '/api/findings?scanner=zap,nuclei'],
    ['GET', '/api/findings?scanner=testssl,trivy'],
    ['GET', '/api/findings?target=C%3A%2FProjects%2Fmy%20app'],
    ['PUT', '/api/remediations/3f2b8c1e-0000-4000-8000-000000000000'],
    // PDF security scanner (reads only - uploads go through the main process)
    ['GET', '/api/pdf/analyses'],
    ['GET', '/api/pdf/analyses?page=2&per_page=25&risk=high,critical&q=invoice'],
    ['GET', '/api/pdf/analyses/3f2b8c1e-0000-4000-8000-000000000000'],
    ['DELETE', '/api/pdf/analyses/3f2b8c1e-0000-4000-8000-000000000000'],
    // VAOC
    ['GET', '/api/ops/status'],
    ['GET', '/api/ops/environment'],
    ['POST', '/api/ops/tools/clamav/verify'],
    ['GET', '/api/ops/tools/nmap/history?limit=10'],
    ['POST', '/api/ops/intel/clamav/update'],
    ['GET', '/api/ops/intel/kev'],
    ['POST', '/api/ops/intel/kev/update'],
    ['GET', '/api/ops/intel/epss'],
    ['POST', '/api/ops/intel/epss/update'],
    ['GET', '/api/ops/intel/history?limit=10&source=clamav'],
    ['GET', '/api/ops/intel/history?limit=10&source=cisa_kev'],
    ['POST', '/api/ops/repairs/directories'],
    // reconnaissance
    ['GET', '/api/recon/ranges'],
    ['POST', '/api/recon/ranges'],
    ['GET', '/api/recon/ranges/3f2b8c1e-0000-4000-8000-000000000000'],
    ['GET', '/api/recon/ranges/3f2b8c1e-0000-4000-8000-000000000000/sweeps'],
    ['PUT', '/api/recon/ranges/3f2b8c1e-0000-4000-8000-000000000000/authorization'],
    ['POST', '/api/recon/ranges/3f2b8c1e-0000-4000-8000-000000000000/sweeps'],
    ['GET', '/api/recon/sweeps/3f2b8c1e-0000-4000-8000-000000000000'],
    ['POST', '/api/recon/sweeps/3f2b8c1e-0000-4000-8000-000000000000/cancel'],
    // reports in every format, scheduled reports, asset details and import
    ['POST', '/api/scans/abc/report?format=html'],
    ['POST', '/api/scans/abc/report?format=sarif'],
    ['GET', '/api/reports/schedules'],
    ['POST', '/api/reports/schedules'],
    ['PUT', '/api/reports/schedules/3f2b8c1e-0000-4000-8000-000000000000'],
    ['DELETE', '/api/reports/schedules/3f2b8c1e-0000-4000-8000-000000000000'],
    ['POST', '/api/reports/schedules/3f2b8c1e-0000-4000-8000-000000000000/run'],
    // scheduled scans
    ['GET', '/api/scans/schedules'],
    ['POST', '/api/scans/schedules'],
    ['PUT', '/api/scans/schedules/3f2b8c1e-0000-4000-8000-000000000000'],
    ['DELETE', '/api/scans/schedules/3f2b8c1e-0000-4000-8000-000000000000'],
    ['POST', '/api/scans/schedules/3f2b8c1e-0000-4000-8000-000000000000/run'],
    ['PUT', '/api/assets/3f2b8c1e-0000-4000-8000-000000000000/details'],
    ['POST', '/api/assets/import'],
    // site logins
    ['GET', '/api/settings/logins'],
    ['POST', '/api/settings/logins/staging_2/check'],
    ['GET', '/api/coverage'],
    ['GET', '/api/scans/3f2b8c1e-0000-4000-8000-000000000000/coverage'],
    ['GET', '/api/scans/3f2b8c1e-0000-4000-8000-000000000000/delta'],
  ];
  for (const [method, path] of allowed) {
    test(`allows ${method} ${path}`, () => assert.ok(isAllowedCall(method, path)));
  }

  const refused: Array<[unknown, unknown]> = [
    ['PUT', '/api/backups/folder'], // the main process alone passes paths and starts a restore
    ['POST', '/api/backups/prepare-file'],
    ['POST', '/api/backups/restore'],
    ['DELETE', '/api/assets/abc'], // wrong verb for the path
    ['GET', '/api/scans/../../etc'], // traversal
    ['GET', '/api/scans/abc/report/download'], // binary, main-process only
    ['GET', 'http://example.com/api/scans'], // absolute URL
    ['GET', '/api/findings?severity=high&x=1'], // extra query
    ['PATCH', '/api/scans'],
    ['POST', '/api/coverage'],
    ['GET', '/api/scans/abc/coverage/x'],
    ['GET', '/api/unknown'],
    ['get', '/api/scans'], // exact verbs only
    [42, '/api/scans'],
    ['GET', null],
    ['DELETE', '/api/ai/config'],
    ['POST', '/api/ai/models'],
    ['POST', '/api/remediations/abc/execute'], // VISTA never executes a plan
    ['PUT', '/api/remediations/abc/approve'],
    ['GET', '/api/activity?limit=99999'],
    ['GET', '/api/progress?weeks=999'],
    ['GET', '/api/activity?kind=scan&kind=ai'], // repeated key
    ['GET', '/api/activity?kind=Scan'],
    ['GET', '/api/activity?'], // empty query
    ['GET', '/api/scans?limit=5'], // no query on this route
    ['GET', '/api/findings?sort=password'],
    ['GET', '/api/findings?limit=1000'],
    ['GET', '/api/findings?min_cvss=11'],
    ['GET', '/api/findings?severity=high,urgent'],
    ['GET', '/api/findings?scanner=openvas'],
    ['GET', '/api/findings?q=%0Ainjected'], // control characters
    ['GET', '/api/findings?q=%E0%A4%A'], // malformed escape
    ['GET', '/api/findings?constructor=x'], // prototype keys are not parameters
    ['GET', '/api/findings?__proto__=x'],
    ['POST', '/api/scans/abc/report?format=exe'],
    ['GET', '/api/reports/schedules/3f2b8c1e-0000-4000-8000-000000000000/download'], // binary, not through the proxy
    ['DELETE', '/api/reports/schedules'],
    ['POST', '/api/reports/schedules/../../scans'],
    ['PUT', '/api/scans/schedules'], // edits need a schedule id
    ['GET', '/api/scans/schedules/3f2b8c1e-0000-4000-8000-000000000000/run'], // running is POST only
    ['POST', '/api/scans/schedules/../../assets'], // traversal
    ['POST', '/api/scans/schedules/abc/run/now'],
    ['PATCH', '/api/scans/schedules/3f2b8c1e-0000-4000-8000-000000000000'],
    ['PUT', '/api/assets/import'],
    ['GET', '/api/assets/import'],
    ['PUT', '/api/assets/3f2b8c1e-0000-4000-8000-000000000000/owner'],
    ['GET', '/api/scans/abc/report/download?format=pdf'], // binary, main-process only
    ['GET', '/api/remediations/abc/export?format=md'], // main-process only
    ['GET', '/api/scanners/openvas'],
    ['PUT', '/api/settings/logins'], // a login is set in .env only
    ['POST', '/api/settings/logins'],
    ['POST', '/api/settings/logins/../notifications/test/check'],
    ['GET', '/api/settings/logins/staging'],
    ['POST', '/api/pdf/analyses'], // upload is main-process only (multipart)
    ['POST', '/api/ops/tools/openvas/verify'], // fixed tool names only
    ['POST', '/api/ops/repairs/format-disk'], // fixed repair names only
    ['POST', '/api/ops/intel/nuclei/update'], // nuclei templates use the scanner route
    ['GET', '/api/ops/intel/history?source=web'],
    ['GET', '/api/ops/intel/epss?cve=CVE-2021-44228'], // no query - CVE IDs never leave in a request
    ['DELETE', '/api/ops/intel/epss'],
    ['POST', '/api/ops/intel/epss/../../repairs/directories'],
    ['GET', '/api/ops/intel/epss/update'],
    ['DELETE', '/api/ops/status'],
    ['DELETE', '/api/recon/ranges/3f2b8c1e-0000-4000-8000-000000000000'], // ranges are deauthorized, not deleted
    ['GET', '/api/recon/ranges?cidr=10.0.0.0/8'], // no query on this route
    ['POST', '/api/recon/sweeps'], // a sweep always belongs to a range
    ['POST', '/api/recon/ranges/../../scans'],
    ['GET', '/api/pdf/analyses/abc/export?format=json'], // main-process only
    ['GET', '/api/pdf/analyses?q=%0Ax'], // control characters
    ['GET', '/api/pdf/analyses?risk=HIGH'],
    ['GET', '/api/pdf/analyses?per_page=1000'],
    ['POST', '/api/scanners/zap/templates/update'], // only Nuclei has templates
    ['POST', '/api/scanners/zap/run'], // there is no raw scanner endpoint
    ['PUT', '/api/remediations/abc/applied'], // edits are PUT on the plan itself only
    ['PUT', '/api/remediations'],
    ['DELETE', '/api/remediations/abc'],
    ['POST', '/api/scanners/nikto/templates/update'],
    ['POST', '/api/scanners/nuclei/run'], // there is no raw scanner endpoint
    ['PUT', '/api/scanners/nuclei'],
    ['GET', '/api/system/logs?lines=all'],
    ['DELETE', '/api/scans/jobs/../x'],
    ['GET', '/api/findings?' + 'q=x&'.repeat(300)], // oversized query
    ['POST', '/api/findings/../ai/analysis'],
  ];
  for (const [method, path] of refused) {
    test(`refuses ${String(method)} ${String(path)}`, () => assert.equal(isAllowedCall(method, path), false));
  }
});

describe('backend request timeouts', () => {
  test('AI generation calls get the long timeout', () => {
    assert.equal(timeoutFor('POST', '/api/findings/abc/analysis'), 300_000);
    assert.equal(timeoutFor('POST', '/api/findings/abc/remediation'), 300_000);
    assert.equal(timeoutFor('POST', '/api/ai/chat'), 300_000);
  });
  test('scanner detection and diagnostics get the scanner timeout', () => {
    assert.equal(timeoutFor('GET', '/api/scanners?refresh=1'), 120_000);
    assert.equal(timeoutFor('POST', '/api/scanners/nuclei/diagnostics'), 120_000);
    assert.equal(timeoutFor('GET', '/api/tools/health'), 120_000);
    assert.equal(timeoutFor('POST', '/api/scans'), 120_000);
    assert.equal(timeoutFor('PUT', '/api/settings/scanners'), 120_000);
  });
  test('everything else keeps the short timeout', () => {
    assert.equal(timeoutFor('GET', '/api/findings/abc/analysis'), 15_000);
    assert.equal(timeoutFor('GET', '/api/scanners'), 15_000);
    assert.equal(timeoutFor('GET', '/api/scans'), 15_000);
    assert.equal(timeoutFor('PUT', '/api/ai/config'), 15_000);
  });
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

  test('run-in-background is a true/false choice only', () => {
    assert.deepEqual(sanitizePrefs({ runInBackground: true }), { runInBackground: true });
    assert.deepEqual(sanitizePrefs({ runInBackground: false }), { runInBackground: false });
    assert.deepEqual(sanitizePrefs({ runInBackground: 'yes' }), {});
  });

  test('accepts a plain operator name and rejects anything else', () => {
    assert.deepEqual(sanitizePrefs({ operator: '  Priya N. ' }), { operator: 'Priya N.' });
    assert.deepEqual(sanitizePrefs({ operator: null }), { operator: null });
    assert.deepEqual(sanitizePrefs({ operator: '<script>' }), {});
    assert.deepEqual(sanitizePrefs({ operator: 'x'.repeat(61) }), {});
  });

  test('tolerates garbage input', () => {
    assert.deepEqual(sanitizePrefs(null), {});
    assert.deepEqual(sanitizePrefs('theme=dark'), {});
  });
});

describe('request body cap', () => {
  test('only asset import may carry a whole file', () => {
    assert.equal(maxBodyFor('POST', '/api/assets/import'), 2_600_000);
    assert.equal(maxBodyFor('PUT', '/api/assets/import'), 16_384);
    assert.equal(maxBodyFor('POST', '/api/assets'), 16_384);
    assert.equal(maxBodyFor('PUT', '/api/ai/config'), 16_384);
  });
});
