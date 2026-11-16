/* Remediation priority: a transparent adjustment of CVSS, never a black box. */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { currentFindings, prioritize, rank, tierFor, SEVERITY_BASE } from '../src/lib/priority';
import type { Scan } from '../src/lib/types';
import { finding, scan as makeScan } from './fixtures';

describe('scanner-reported severity it cannot read', () => {
  test('an unclassified finding gets a real, explained score - never NaN', () => {
    const p = prioritize(finding({ severity: 'unclassified', cvss_score: null, cvss_source: null }));
    assert.ok(Number.isFinite(p.score));
    assert.equal(p.base, SEVERITY_BASE.unclassified);
    assert.equal(p.baseSource, 'severity');
    assert.match(p.factors[0].label, /unclassified/i);
  });

  test("an AI-proposed CVSS is used only when the scanner gave none, and says so", () => {
    const ai = prioritize(finding({ cvss_score: null, cvss_source: null, ai_cvss_score: 9.1 }));
    assert.equal(ai.base, 9.1);
    assert.equal(ai.baseSource, 'ai');
    const both = prioritize(finding({ cvss_score: 5.0, ai_cvss_score: 9.8 }));
    assert.equal(both.base, 5.0);
    assert.equal(both.baseSource, 'scanner');
  });
});

describe('partial scans', () => {
  const f = (id: string, scan_id: string) => finding({ id, scan_id });
  test('a completed scan wins over a later partial one', () => {
    const scans = [makeScan({ id: 'old', status: 'completed', started_at: '2026-09-01T00:00:00Z' }), makeScan({ id: 'new', status: 'partial', started_at: '2026-09-02T00:00:00Z' })];
    assert.deepEqual(currentFindings([f('a', 'old'), f('b', 'new')], scans).map((x) => x.id), ['a']);
  });
  test('a partial scan counts when the target has no completed scan', () => {
    const scans = [makeScan({ id: 'p', status: 'partial' }), makeScan({ id: 'x', status: 'failed', started_at: '2026-09-09T00:00:00Z' })];
    assert.deepEqual(currentFindings([f('a', 'p'), f('b', 'x')], scans).map((x) => x.id), ['a']);
  });
});

describe('prioritize', () => {
  test('staging keeps the CVSS score unchanged', () => {
    const p = prioritize(finding());
    assert.equal(p.score, 7.5);
    assert.equal(p.baseSource, 'scanner');
    assert.equal(p.tier, 'P2');
  });

  test('production raises and lab lowers priority, with the reason recorded', () => {
    const prod = prioritize(finding({ environment: 'production' }));
    const lab = prioritize(finding({ environment: 'lab' }));
    assert.equal(prod.score, 8.5);
    assert.equal(lab.score, 6.5);
    assert.ok(prod.factors.some((f) => f.label.startsWith('Production') && f.delta === 1));
  });

  test('an unscored finding falls back to its severity band and says so', () => {
    const p = prioritize(finding({ cvss_score: null, cvss_source: null, severity: 'critical' }));
    assert.equal(p.base, SEVERITY_BASE.critical);
    assert.equal(p.baseSource, 'severity');
    assert.ok(p.factors.some((f) => f.label.startsWith('Unscored')));
  });

  test('AI-proposed CVSS is flagged as such', () => {
    const p = prioritize(finding({ cvss_source: 'ai' }));
    assert.equal(p.baseSource, 'ai');
    assert.ok(p.factors.some((f) => /AI/.test(f.label)));
  });

  test('sensitive exposure, a failed fix and corroboration each add weight', () => {
    const p = prioritize(finding({ port: 3389, verify_status: 'STILL_DETECTED', sources: ['nmap', 'nuclei'] }));
    assert.equal(p.score, 7.5 + 0.5 + 0.5 + 0.3);
  });

  test('a verified fix drops out of the queue', () => {
    const p = prioritize(finding({ verify_status: 'FIXED', environment: 'production' }));
    assert.equal(p.score, 0);
    assert.equal(p.tier, 'P4');
  });

  test('informational observations never outrank real weaknesses', () => {
    const p = prioritize(finding({ severity: 'info', cvss_score: 6, environment: 'production' }));
    assert.ok(p.score <= 1);
  });

  test('scores stay within 0-10', () => {
    const p = prioritize(finding({ cvss_score: 10, environment: 'production', port: 22, verify_status: 'STILL_DETECTED', sources: ['a', 'b'] }));
    assert.equal(p.score, 10);
  });
});

describe('tiers and ranking', () => {
  test('tier thresholds', () => {
    assert.deepEqual([9, 8.9, 7, 6.9, 4, 3.9].map(tierFor), ['P1', 'P2', 'P2', 'P3', 'P3', 'P4']);
  });

  test('rank orders by priority, then severity, then recency', () => {
    const ranked = rank([
      finding({ id: 'low', cvss_score: 3 }),
      finding({ id: 'prod', environment: 'production' }),
      finding({ id: 'stage-old', detected_at: '2026-01-01T00:00:00+00:00' }),
      finding({ id: 'stage-new' }),
    ]);
    assert.deepEqual(
      ranked.map((r) => r.finding.id),
      ['prod', 'stage-new', 'stage-old', 'low'],
    );
  });
});

describe('current findings', () => {
  const scan = (id: string, target: string, started: string, status: Scan['status'] = 'completed'): Scan => ({
    id,
    asset_id: null,
    target,
    status,
    stage: null,
    error: null,
    started_at: started,
    finished_at: null,
    open_ports: 0,
    core_score: null,
    finding_count: 0,
  });

  test("only each target's latest completed scan counts", () => {
    const scans = [
      scan('old', 'a', '2026-09-01T00:00:00+00:00'),
      scan('new', 'a', '2026-09-10T00:00:00+00:00'),
      scan('running', 'a', '2026-09-20T00:00:00+00:00', 'running'),
      scan('b1', 'b', '2026-09-05T00:00:00+00:00'),
    ];
    const findings = [
      finding({ id: 'old-rdp', scan_id: 'old' }),
      finding({ id: 'new-rdp', scan_id: 'new' }),
      finding({ id: 'b-tls', scan_id: 'b1' }),
    ];
    assert.deepEqual(
      currentFindings(findings, scans).map((f) => f.id),
      ['new-rdp', 'b-tls'],
    );
  });
});
