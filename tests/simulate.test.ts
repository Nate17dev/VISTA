/* Fix simulator: findings are grouped by the change that clears them, and the
 * result uses the backend's own score rule. */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { fixesToClear, groupFixes, SCORE_WEIGHT, simulate } from '../src/lib/simulate';
import type { Finding, Scan } from '../src/lib/types';
import { finding, job } from './fixtures';

const scans = [{ jobs: [job({ id: 'done' }), job({ id: 'broken', status: 'failed' })] }] as unknown as Scan[];
const f = (id: string, patch: Partial<Finding> = {}): Finding => finding({ id, job_id: 'done', environment: 'staging', ...patch });
const pkg = (id: string, cve: string, fixed = true, patch: Partial<Finding> = {}): Finding =>
  f(id, {
    scanner: 'trivy', sources: ['trivy'], port: null, cve_ids: [cve], title: `lodash: ${cve}`,
    description: `lodash 4.17.0 in web/package-lock.json is affected by ${cve}.`,
    remediation: fixed ? 'Upgrade lodash to 4.17.21 (in web/package-lock.json), then re-test this finding.' : 'No fixed version of lodash is listed yet. Check whether',
    ...patch,
  });

test('the score weights match the backend', () => {
  const source = readFileSync('backend/app/scanning/jobs.py', 'utf8');
  const literal = /SEVERITY_WEIGHT = (\{[^}]+\})/.exec(source);
  assert.ok(literal);
  assert.deepEqual(SCORE_WEIGHT, JSON.parse(literal[1]));
});

describe('grouping', () => {
  test('one package upgrade clears all its flaws, except those with no fix', () => {
    const groups = groupFixes([pkg('a', 'CVE-1'), pkg('b', 'CVE-2'), pkg('c', 'CVE-3', false)]);
    assert.deepEqual(groups.map((g) => [g.title, g.findings.length, g.available]).sort(), [
      ['No fix yet for lodash in web/package-lock.json', 1, false],
      ['Update lodash in web/package-lock.json', 2, true],
    ]);
  });

  test('versions with spaces and scoped packages are read', () => {
    const [g] = groupFixes([pkg('a', 'CVE-1', true, { description: '@a/b unknown version in x y/yarn.lock is affected by CVE-1.' })]);
    assert.equal(g.title, 'Update @a/b in x y/yarn.lock');
  });

  test('the same check on several pages is one fix; other ports and targets are not', () => {
    const base = { template_id: 'missing-header', title: 'Missing header' };
    assert.equal(groupFixes([f('a', { ...base, url: '/a' }), f('b', { ...base, url: '/b' })]).length, 1);
    assert.equal(groupFixes([f('a', base), f('b', { ...base, port: 8443 }), f('c', { ...base, target: 'other' })]).length, 3);
  });

  test('an issue two scanners confirmed is one fix', () => {
    const both = { cve_ids: ['CVE-9'], sources: ['nuclei', 'zap'] as Finding['sources'] };
    assert.equal(groupFixes([f('a', both), f('b', { ...both, scanner: 'zap', title: 'Other words', cve_ids: ['cve-9'] })]).length, 1);
  });

  test('fixed and informational findings are left out', () => {
    assert.deepEqual(groupFixes([f('a', { verify_status: 'FIXED' }), f('b', { severity: 'info', cvss_score: null })]), []);
  });

  test('one critical outranks many small ones', () => {
    const minor = [1, 2, 3, 4, 5].map((n) => f(`m${n}`, { title: 'Banner', severity: 'low', cvss_score: 3 }));
    assert.equal(groupFixes([...minor, f('big', { title: 'RCE', severity: 'critical', cvss_score: 9.8 })])[0].title, 'RCE');
  });
});

describe('result', () => {
  const critical = f('x', { title: 'RCE', severity: 'critical', cvss_score: 9.8 });
  const low = f('y', { title: 'Banner', severity: 'low', cvss_score: 3 });

  test('the score follows the backend rule, before and after', () => {
    const all = [critical, low];
    const [rce] = groupFixes(all);
    assert.deepEqual(simulate(all, scans, []).scores, [{ target: '10.0.0.5', before: 56, after: 56 }]);
    const r = simulate(all, scans, [rce]);
    assert.deepEqual(r.scores, [{ target: '10.0.0.5', before: 56, after: 96 }]);
    assert.deepEqual([r.before.P1, r.after.P1, r.cleared, r.open], [1, 0, 1, 2]);
    assert.equal(simulate(all, scans, groupFixes(all)).scores[0].after, 100);
  });

  test('a confirmed issue costs its highest severity once', () => {
    const both = { cve_ids: ['CVE-9'], sources: ['nuclei', 'zap'] as Finding['sources'], title: 'T' };
    assert.equal(simulate([f('a', { ...both, severity: 'high' }), f('b', { ...both, severity: 'medium' })], scans, []).scores[0].before, 75);
  });

  test('a score never goes below 0, and scanners that failed do not count', () => {
    const many = [1, 2, 3].map((n) => f(`c${n}`, { title: `RCE ${n}`, severity: 'critical', cvss_score: 9.8 }));
    assert.equal(simulate(many, scans, []).scores[0].before, 0);
    assert.equal(simulate(many, scans, groupFixes(many).slice(0, 1)).scores[0].after, 20);
    assert.deepEqual(simulate([f('z', { job_id: 'broken' })], scans, []).scores, []);
  });

  test('the shortest list clears a tier completely and holds nothing extra', () => {
    const all = [critical, low, f('h', { title: 'Weak TLS', cvss_score: 7.5 })];
    const fixes = groupFixes(all);
    const p1 = fixesToClear(fixes, 'P1');
    assert.deepEqual(p1.map((g) => g.title), ['RCE']);
    const r = simulate(all, scans, fixesToClear(fixes, 'P2'));
    assert.deepEqual([r.after.P1, r.after.P2, r.after.P4], [0, 0, 1]);
    assert.deepEqual(fixesToClear(groupFixes([pkg('a', 'CVE-1', false, { cvss_score: 9.9 })]), 'P1'), []);
  });
});
