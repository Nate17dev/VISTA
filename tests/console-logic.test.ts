/* The logic behind what the console shows: the vulnerability register's
 * filters and sorting, the scan pipeline's stage states, the attack-surface
 * graph, and target checks. Every state must come from a real record. */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { emptyFilter, facetCounts, matches, sortRows, toRows } from '../src/lib/findings';
import { jobPercent, pipelineFor, scanPercent } from '../src/lib/pipeline';
import { buildSurface, domainOf } from '../src/lib/surface';
import { urlOnHost } from '../src/lib/targets';
import { severityCounts } from '../src/lib/format';
import { asset, finding, job, remediation, scan } from './fixtures';

describe('vulnerability register', () => {
  const all = [
    finding({ id: 'a', title: 'Exposed .git', severity: 'critical', cvss_score: 9.8, scanner: 'nuclei', cve_ids: ['CVE-2021-41773'], target: 'web.lab' }),
    finding({ id: 'b', title: 'Missing CSP', severity: 'medium', cvss_score: null, cvss_source: null, scanner: 'zap', cwe_ids: ['CWE-693'], target: 'app.lab', verify_status: 'FIXED' }),
    finding({ id: 'c', title: 'Server banner', severity: 'unclassified', cvss_score: null, cvss_source: null, scanner: 'nikto', target: 'web.lab' }),
    finding({ id: 'd', title: 'RDP exposed', severity: 'medium', cvss_score: 5.3, scanner: 'nmap', port: 3389, target: 'app.lab', verify_status: 'STILL_DETECTED' }),
  ];

  test('search covers CVE, CWE, port and words in any order', () => {
    const q = (query: string) => all.filter((f) => matches(f, { ...emptyFilter(), query })).map((f) => f.id);
    assert.deepEqual(q('cve-2021-41773'), ['a']);
    assert.deepEqual(q('CWE-693'), ['b']);
    assert.deepEqual(q('3389'), ['d']);
    assert.deepEqual(q('git exposed'), ['a']);
  });

  test('facets combine: severity AND scanner AND status AND asset', () => {
    const filter = { ...emptyFilter(), severities: new Set(['medium'] as const), states: new Set(['still_detected'] as const) };
    assert.deepEqual(all.filter((f) => matches(f, filter)).map((f) => f.id), ['d']);
    const byAsset = { ...emptyFilter(), targets: new Set(['web.lab']), scanners: new Set(['nikto'] as const) };
    assert.deepEqual(all.filter((f) => matches(f, byAsset)).map((f) => f.id), ['c']);
  });

  test('unscored findings sort last by CVSS in both directions', () => {
    const ids = (dir: 'asc' | 'desc') => sortRows(toRows(all), 'cvss', dir).map((r) => r.finding.id);
    assert.deepEqual(ids('desc').slice(-2).sort(), ['b', 'c']);
    assert.deepEqual(ids('asc').slice(-2).sort(), ['b', 'c']);
    assert.equal(ids('desc')[0], 'a');
    assert.equal(ids('asc')[0], 'd');
  });

  test('severity sort puts unclassified after low but before info', () => {
    const rows = sortRows(toRows([...all, finding({ id: 'e', severity: 'info' }), finding({ id: 'f', severity: 'low' })]), 'severity', 'desc');
    const order = rows.map((r) => r.finding.severity);
    assert.ok(order.indexOf('low') < order.indexOf('unclassified') && order.indexOf('unclassified') < order.indexOf('info'));
  });

  test('facet counts and severity counts include unclassified', () => {
    const f = facetCounts(all);
    assert.equal(f.scanners.get('zap'), 1);
    assert.equal(f.states.get('fixed'), 1);
    assert.equal(severityCounts(all).unclassified, 1);
  });
});

describe('scan pipeline', () => {
  const running = scan({
    status: 'running',
    finished_at: null,
    scanners: ['nmap', 'nuclei'],
    jobs: [
      job({ scanner: 'nmap', status: 'completed', findings_count: 2 }),
      job({ id: 'j2', scanner: 'nuclei', status: 'running', finished_at: null, progress: { percent: 40, requests: 400, total: 1000 } }),
    ],
  });

  test('scanner stages come from job states; unselected and missing scanners are marked as such', () => {
    const stages = pipelineFor(running, [], [], [
      { name: 'nikto', available: false } as never,
      { name: 'zap', available: true } as never,
    ]);
    const state = Object.fromEntries(stages.map((s) => [s.id, s.state]));
    assert.equal(state.target, 'done');
    assert.equal(state.nmap, 'done');
    assert.equal(state.nuclei, 'active');
    assert.equal(state.nikto, 'unavailable');
    assert.equal(state.zap, 'skipped');
    // nothing downstream is claimed while the scan runs
    assert.equal(state.analysis, 'waiting');
    assert.equal(state.prioritization, 'waiting');
  });

  test('a folder scan shows Trivy only, and a host scan never shows it', () => {
    const ids = (s: ReturnType<typeof scan>) => pipelineFor(s, [], []).map((x) => x.id);
    const folder = ids(scan({ jobs: [job({ scanner: 'trivy' })] }));
    assert.ok(folder.includes('trivy') && !folder.includes('nmap'));
    assert.ok(!ids(running).includes('trivy') && ids(running).includes('testssl'));
  });

  test('a folder is labelled by its name, a URL or host in full', () => {
    const label = (target: string) => pipelineFor(scan({ target, requested_target: target }), [], [])[0].detail;
    assert.equal(label('C:/Projects/my.app'), 'my.app');
    assert.equal(label('/home/sam/api'), 'api');
    assert.equal(label('https://web.lab/login'), 'https://web.lab/login');
    assert.equal(label('10.0.0.5'), '10.0.0.5');
  });

  test('progress is the scanner’s own figure, or nothing', () => {
    assert.equal(jobPercent(running.jobs![1]), 40);
    assert.equal(jobPercent(job({ status: 'running', progress: null })), null);
    assert.equal(jobPercent(job({ status: 'running', progress: { phase: 'spider', jobs_done: 1, jobs_total: 3, percent: 33 } })), 33);
    assert.equal(scanPercent(running), 70);
  });

  test('after the scan, stages reflect what actually happened to the findings', () => {
    const done = scan({ jobs: [job()] });
    const findings = [finding({ id: 'x', scan_id: 's1', has_ai_analysis: true }), finding({ id: 'y', scan_id: 's1', verify_status: 'FIXED' })];
    const plans = [remediation({ finding_id: 'x', status: 'approved', outcome: 'approved', approved_by: 'sam' })];
    const state = Object.fromEntries(pipelineFor(done, findings, plans).map((s) => [s.id, s]));
    assert.equal(state.analysis.state, 'partial');
    assert.equal(state.analysis.detail, '1 of 2 analysed');
    assert.equal(state.prioritization.state, 'done');
    assert.equal(state.remediation.state, 'done');
    assert.equal(state.verification.state, 'done');
  });

  test('a clean scan skips the downstream stages instead of pretending they ran', () => {
    const state = Object.fromEntries(pipelineFor(scan({ jobs: [job()] }), [], []).map((s) => [s.id, s.state]));
    assert.equal(state.analysis, 'skipped');
    assert.equal(state.verification, 'skipped');
  });

  test('a failed scanner is a failed stage', () => {
    const s = scan({ status: 'partial', jobs: [job({ status: 'failed', error: 'nikto exited with code 2' })] });
    const nmap = pipelineFor(s, [], []).find((x) => x.id === 'nmap')!;
    assert.equal(nmap.state, 'failed');
    assert.match(nmap.detail, /exited with code 2/);
  });
});

describe('attack surface', () => {
  const assets = [asset({ id: 'a1', host: 'web.corp.example' }), asset({ id: 'a2', host: '10.0.0.9', authorized: false })];
  const scans = [scan({ target: 'web.corp.example', open_ports: 4 })];
  const findings = [
    finding({ id: 'v1', target: 'web.corp.example', port: 443, severity: 'critical' }),
    finding({ id: 'v2', target: 'web.corp.example', port: 443, severity: 'low' }),
    finding({ id: 't1', target: 'web.corp.example', port: 443, severity: 'info', tags: ['tech'], title: 'nginx' }),
    finding({ id: 'v3', target: 'web.corp.example', port: null, url: 'http://web.corp.example:8080/x', severity: 'medium', scanner: 'zap' }),
    finding({ id: 'fx', target: 'web.corp.example', port: 22, severity: 'high', verify_status: 'FIXED' }),
  ];
  const s = buildSurface(assets, findings, scans);
  const node = (id: string) => s.nodes.find((n) => n.id === id);

  test('layers: internet, domain, host, port, then technology and vulnerabilities', () => {
    assert.equal(node('internet')!.layer, 0);
    assert.equal(node('domain:corp.example')!.layer, 1);
    assert.equal(domainOf('web.corp.example'), 'corp.example');
    assert.equal(domainOf('10.0.0.9'), null);
    assert.equal(node('host:web.corp.example')!.openPorts, 4);
    assert.equal(node('host:10.0.0.9')!.authorized, false);
    assert.ok(node('port:web.corp.example|443'));
    assert.ok(node('port:web.corp.example|8080'), 'port taken from the finding URL');
    assert.equal(node('tech:t1')!.kind, 'tech');
  });

  test('project folders are not network hosts, so neither they nor their findings are on the surface', () => {
    const path = 'C:/Projects/my.app';
    const g = buildSurface([...assets, asset({ id: 'p1', kind: 'folder', host: path })], [...findings, finding({ id: 'd1', target: path, port: null, scanner: 'trivy' })], scans);
    assert.deepEqual(g.nodes.map((n) => n.id), s.nodes.map((n) => n.id));
  });

  test('verified fixes are not on the surface', () => {
    assert.equal(node('vuln:fx'), undefined);
    assert.equal(node('port:web.corp.example|22'), undefined);
  });

  test('exposure paths run from the Internet to open critical and high findings only', () => {
    assert.equal(s.paths, 1);
    for (const id of ['internet', 'domain:corp.example', 'host:web.corp.example', 'port:web.corp.example|443', 'vuln:v1']) assert.ok(node(id)!.onPath, id);
    assert.equal(node('vuln:v2')!.onPath, false);
    assert.equal(node('host:10.0.0.9')!.onPath, false);
  });

  test('busy ports fold into "+N more" rather than flooding the map', () => {
    const many = Array.from({ length: 7 }, (_, i) => finding({ id: `m${i}`, target: 'web.corp.example', port: 80, severity: 'low' }));
    const g = buildSurface(assets, many, scans, { maxPerPort: 3 });
    assert.equal(g.nodes.filter((n) => n.kind === 'vuln').length, 3);
    assert.equal(g.nodes.find((n) => n.kind === 'more')!.findingIds!.length, 4);
  });

  test('IPv6 hosts keep their ports apart', () => {
    const g = buildSurface([asset({ host: 'fd00::5' })], [finding({ target: 'fd00::5', port: 443 })], []);
    assert.ok(g.nodes.find((n) => n.id === 'port:fd00::5|443'));
  });
});

describe('targets', () => {
  test('a URL must be http(s) on exactly the asset host, without credentials', () => {
    assert.ok(urlOnHost('https://app.lab/login', 'app.lab'));
    assert.ok(urlOnHost('http://[fd00::5]:8080/', 'fd00::5'));
    assert.equal(urlOnHost('https://app.lab.evil.com/', 'app.lab'), false);
    assert.equal(urlOnHost('ftp://app.lab/', 'app.lab'), false);
    assert.equal(urlOnHost('https://user:pw@app.lab/', 'app.lab'), false);
    assert.equal(urlOnHost('not a url', 'app.lab'), false);
  });
});
