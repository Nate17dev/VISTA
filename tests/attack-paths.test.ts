/* Attack paths: only from recorded evidence, two different findings on one
 * host, and the suggested fixes really break the path. */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { bestSingleFix, findAttackPaths, RULES, simulateLink } from '../src/lib/attackPaths';
import { groupFixes, remaining } from '../src/lib/simulate';
import type { Finding } from '../src/lib/types';
import { finding } from './fixtures';

const f = (id: string, patch: Partial<Finding>): Finding => finding({ id, title: id, cvss_score: null, severity: 'medium', scanner: 'zap', sources: ['zap'], ...patch });
const xss = f('xss', { cwe_ids: ['CWE-79'], severity: 'high' });
const cookie = f('cookie', { cwe_ids: ['CWE-1004'], severity: 'low' });
const rules = (list: Finding[]): string[] => findAttackPaths(list).map((p) => p.rule);

describe('when there is a path', () => {
  test('two weaknesses that combine, on one site', () => {
    const [p] = findAttackPaths([xss, cookie]);
    assert.equal(p.rule, 'script-to-session');
    assert.deepEqual([p.target, p.port, p.steps.map((s) => s.findings.map((x) => x.id))], ['10.0.0.5', 443, [['xss'], ['cookie']]]);
  });

  test('every rule can be matched by what its scanners record', () => {
    const evidence: Record<string, Partial<Finding>[]> = {
      'code-to-database': [{ cwe_ids: ['CWE-78'], severity: 'high' }, { scanner: 'nmap', scanner_ref: 'mysql', port: 3306 }],
      'request-to-database': [{ cwe_ids: ['CWE-918'] }, { scanner: 'nmap', scanner_ref: 'ms-sql-s', port: 1433 }],
      'leak-to-sign-in': [{ scanner: 'nuclei', tags: ['exposure', 'git'] }, { scanner: 'nuclei', tags: ['panel'], severity: 'info' }],
      'guess-sign-in': [{ scanner: 'nmap', scanner_ref: 'ms-wbt-server', port: 3389 }, { cwe_ids: ['CWE-307'] }],
      'version-to-exploit': [{ scanner_ref: 'plugin 10036', severity: 'low' }, { scanner: 'nuclei', cve_ids: ['CVE-2021-41773'], severity: 'critical' }],
      'script-to-session': [{ cwe_ids: ['CWE-79'] }, { cwe_ids: ['CWE-1004'] }],
      'network-to-session': [{ scanner: 'testssl', scanner_ref: 'SSLv3' }, { cwe_ids: ['CWE-614'] }],
      'forged-request': [{ cwe_ids: ['CWE-352'] }, { cwe_ids: ['CWE-1275'] }],
    };
    assert.deepEqual(Object.keys(evidence).sort(), RULES.map((r) => r.id).sort());
    for (const [rule, steps] of Object.entries(evidence)) assert.deepEqual(rules(steps.map((s, i) => f(`${rule}${i}`, s))), [rule]);
  });
});

describe('when there is none', () => {
  test('one weakness alone, or on another site or host', () => {
    assert.deepEqual(rules([xss]), []);
    assert.deepEqual(rules([xss, { ...cookie, port: 8443 }]), []);
    assert.deepEqual(rules([xss, { ...cookie, target: 'other' }]), []);
  });

  test('one finding cannot be both steps', () => {
    assert.deepEqual(rules([f('both', { cwe_ids: ['CWE-79', 'CWE-1004'] })]), []);
  });

  test('a fixed finding, a project folder, or a title that only sounds right', () => {
    assert.deepEqual(rules([xss, { ...cookie, verify_status: 'FIXED' }]), []);
    assert.deepEqual(rules([{ ...xss, scanner: 'trivy' }, { ...cookie, scanner: 'trivy' }]), []);
    assert.deepEqual(rules([f('a', { title: 'Cross Site Scripting (XSS)' }), cookie]), []);
  });

  test('similar numbers and other private-data checks do not match', () => {
    assert.deepEqual(rules([f('a', { cwe_ids: ['CWE-790'] }), cookie]), []);
    const flaw = f('flaw', { scanner: 'nuclei', cve_ids: ['CVE-1-2'], severity: 'critical' });
    assert.deepEqual(rules([f('ip', { cwe_ids: ['CWE-497'], scanner_ref: 'plugin 2' }), flaw]), []);
    assert.deepEqual(rules([f('v', { scanner_ref: 'plugin 10036' }), { ...flaw, severity: 'low' }]), []);
  });
});

describe('breaking a path', () => {
  test('the suggested fixes really do, and are the fewest', () => {
    const list = [xss, f('xss2', { cwe_ids: ['CWE-79'], title: 'Another place' }), cookie];
    const [p] = findAttackPaths(list);
    assert.deepEqual(p.breakWith!.map((g) => g.title), ['cookie']); // one fix, not the two for the scripts
    assert.deepEqual(findAttackPaths(remaining(list, p.breakWith!)), []);
  });

  test('closing only one of two ways in leaves the path', () => {
    const list = [xss, f('xss2', { cwe_ids: ['CWE-79'], title: 'Another place' }), cookie];
    const [one] = groupFixes(list).filter((g) => g.title === 'xss');
    assert.equal(findAttackPaths(remaining(list, [one])).length, 1);
  });

  test('a step that is only an observation has no fix to offer', () => {
    const [p] = findAttackPaths([f('git', { scanner: 'nuclei', tags: ['exposure', 'git'] }), f('panel', { scanner: 'nuclei', tags: ['panel'], severity: 'info' })]);
    assert.equal(p.steps[1].fixes, null);
    assert.deepEqual(p.breakWith!.map((g) => g.title), ['git']);
  });

  test('the best single fix is the one on the most paths', () => {
    const paths = findAttackPaths([f('rce', { cwe_ids: ['CWE-78'], severity: 'critical' }), f('ssrf', { cwe_ids: ['CWE-918'] }), f('db', { scanner: 'nmap', scanner_ref: 'mysql', port: 3306 })]);
    assert.equal(paths.length, 2);
    assert.deepEqual([bestSingleFix(paths)!.fix.title, bestSingleFix(paths)!.breaks], ['db', 2]);
    assert.equal(bestSingleFix(findAttackPaths([xss, cookie])), null);
  });

  test('the simulator link carries the exact fixes', () => {
    const [p] = findAttackPaths([xss, cookie]);
    assert.deepEqual(new URLSearchParams(simulateLink(p.breakWith!).split('?')[1]).getAll('fix'), p.breakWith!.map((g) => g.id));
  });
});
