/* Blind spots: the "fix it" links lead somewhere that can close the gap, and
 * the launch form only takes known values from a link. */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { fixAll, fixFor, presetFrom } from '../src/lib/coverage';
import type { AssetCoverage, CoverageArea, ScannerInfo, SiteLogin } from '../src/lib/types';

const asset: AssetCoverage['asset'] = { id: 'a1', name: 'Shop', host: 'shop.test', kind: 'host', environment: 'lab', authorized: true };
const area = (p: Partial<CoverageArea>): CoverageArea => ({
  id: 'web_app', label: 'Web application', scanner: 'zap', state: 'not_checked', gaps: [], notes: [], checked_at: null, scan_id: null,
  fix: { scanners: ['zap'], target: null, options: {} }, ...p,
});
const registry = (...ok: string[]): ScannerInfo[] =>
  ['nmap', 'nuclei', 'nikto', 'zap', 'testssl', 'trivy'].map((name) => ({ name, available: ok.includes(name) }) as unknown as ScannerInfo);
const login = { name: 'staging', host: 'shop.test', origin: 'https://shop.test', problem: null } as unknown as SiteLogin;
const query = (to: string): URLSearchParams => new URLSearchParams(to.split('?')[1]);

describe('fix links', () => {
  test('a gap opens the launch form with what it needs', () => {
    const fix = fixFor(asset, area({ state: 'partial', fix: { scanners: ['zap'], target: 'http://shop.test:8080/', options: { zap_mode: 'active' } } }), registry('zap'), [])!;
    const p = presetFrom(query(fix.to))!;
    assert.deepEqual([p.scanners, p.target, p.zapActive], [['zap'], 'http://shop.test:8080/', true]);
    assert.equal(query(fix.to).get('asset'), 'a1');
  });

  test('blockers are fixed first', () => {
    assert.equal(fixFor({ ...asset, authorized: false }, area({}), registry('zap'), [])!.to, '/assets');
    assert.deepEqual(fixFor(asset, area({ scanner: 'testssl', fix: { scanners: ['testssl'], target: null, options: {} } }), registry('zap'), []), { label: 'Set up testssl.sh', to: '/settings/scanners' });
    const signIn = area({ state: 'unknown', scanner: null, fix: { scanners: [], target: null, options: { login: true } } });
    assert.equal(fixFor(asset, signIn, registry('zap'), [])!.to, '/settings/logins');
    const p = presetFrom(query(fixFor(asset, signIn, registry('zap'), [login])!.to))!;
    assert.deepEqual([p.scanners, p.login, p.target], [['zap'], 'staging', 'https://shop.test/']);
  });

  test('nothing to do, no link', () => {
    assert.equal(fixFor(asset, area({ state: 'checked' }), registry('zap'), []), null);
    assert.equal(fixFor(asset, area({ state: 'not_applicable', fix: null }), registry('zap'), []), null);
  });

  test('one scan covers everything unchecked that can run here', () => {
    const areas = [area({}), area({ id: 'services', scanner: 'nmap', state: 'outdated' }), area({ id: 'encryption', scanner: 'testssl' }), area({ id: 'web_server', scanner: 'nikto', state: 'checked' })];
    assert.equal(query(fixAll(asset, areas, registry('nmap', 'zap', 'nikto'))!.to).get('scanners'), 'nmap,zap');
    assert.equal(fixAll({ ...asset, authorized: false }, areas, registry('nmap', 'zap')), null);
  });
});

test('a link can only choose known scanners', () => {
  assert.equal(presetFrom(new URLSearchParams('new=1')), null);
  assert.equal(presetFrom(new URLSearchParams('scanners=evil')), null);
  assert.deepEqual(presetFrom(new URLSearchParams('scanners=evil,nmap&zap=x'))!.scanners, ['nmap']);
  assert.equal(presetFrom(new URLSearchParams('scanners=zap&zap=x'))!.zapActive, false);
});
