/* Fix simulator: what it says about single fixes must match what the
 * simulation itself would show. */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { findAttackPaths } from '../src/lib/attackPaths';
import { bestNext, pathChanges } from '../src/lib/compareFixes';
import { groupFixes, remaining, simulate } from '../src/lib/simulate';
import type { Finding, Scan } from '../src/lib/types';
import { finding, job } from './fixtures';

const scans = [{ jobs: [job({ id: 'done' })] }] as unknown as Scan[];
const f = (id: string, patch: Partial<Finding>): Finding => finding({ id, title: id, job_id: 'done', cvss_score: null, severity: 'medium', scanner: 'zap', sources: ['zap'], ...patch });
const xss = f('xss', { cwe_ids: ['CWE-79'], severity: 'high' });
const xss2 = f('xss-2', { cwe_ids: ['CWE-79'], severity: 'high' });
const cookie = f('cookie', { cwe_ids: ['CWE-1004'], severity: 'low' });
const pick = (list: Finding[], ...titles: string[]) => groupFixes(list).filter((g) => titles.includes(g.title));

describe('attack paths, today and after', () => {
  test('a broken path names the fix that broke it, and only that one', () => {
    const list = [xss, cookie, f('other', {})];
    const [p] = pathChanges(list, pick(list, 'cookie', 'other'));
    assert.deepEqual([p.broken, p.by.map((g) => g.title)], [true, ['cookie']]);
  });

  test('closing half of a step breaks nothing', () => {
    const list = [xss, xss2, cookie];
    const [half] = pathChanges(list, pick(list, 'xss'));
    assert.deepEqual([half.broken, half.by], [false, []]);
    const [both] = pathChanges(list, pick(list, 'xss', 'xss-2'));
    assert.deepEqual([both.broken, both.by.length], [true, 2]);
  });

  test('with nothing on, every path is still there', () => {
    assert.deepEqual(pathChanges([xss, cookie], []).map((p) => p.broken), [false]);
  });
});

describe('best next fix', () => {
  test('a more urgent fix always comes before a bigger gain', () => {
    const rce = f('rce', { severity: 'critical', cvss_score: 9.8, target: 'other' });
    const list = [rce, xss, cookie];
    assert.equal(groupFixes(list)[0].title, 'rce');
    assert.equal(bestNext(list, scans, groupFixes(list), [])!.fix.tier, groupFixes(list)[0].tier);
  });

  test('its promise is what switching it on really does', () => {
    const list = [xss, xss2, cookie, f('plain', { severity: 'high', cwe_ids: [] })];
    const fixes = groupFixes(list);
    let chosen: typeof fixes = [];
    for (let i = 0; i < fixes.length; i += 1) {
      const next = bestNext(list, scans, fixes, chosen)!;
      const now = simulate(list, scans, chosen).scores.find((s) => s.target === next.fix.target)!;
      const pathsNow = findAttackPaths(remaining(list, chosen)).length;
      assert.ok(!chosen.includes(next.fix));
      chosen = [...chosen, next.fix];
      const then = simulate(list, scans, chosen).scores.find((s) => s.target === next.fix.target)!;
      assert.deepEqual(next.score, { before: now.after, after: then.after });
      assert.equal(next.breaks, pathsNow - findAttackPaths(remaining(list, chosen)).length);
    }
    assert.equal(bestNext(list, scans, fixes, chosen), null);
  });

  test('something with no fix yet is never suggested', () => {
    const stuck = f('a', { scanner: 'trivy', sources: ['trivy'], port: null, cve_ids: ['CVE-1'], severity: 'critical', description: 'lodash 4.17.0 in web/package-lock.json is affected by CVE-1.', remediation: 'No fixed version of lodash is listed yet.' });
    assert.equal(bestNext([stuck], scans, groupFixes([stuck]), []), null);
  });
});
