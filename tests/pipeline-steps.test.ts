/* The nine-step strip on the Scanning page: every state comes from job and
 * finding records - nothing is assumed done. */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import { currentStep, pipelineSteps } from '../src/lib/pipeline';
import { finding, job, remediation, scan } from './fixtures';

describe('pipeline steps', () => {
  test('a running scan: recon done, scan active, everything after it waits', () => {
    const s = scan({
      id: 's1',
      status: 'running',
      jobs: [job({ scan_id: 's1', scanner: 'nmap', status: 'completed' }), job({ scan_id: 's1', scanner: 'nuclei', status: 'running' }), job({ scan_id: 's1', scanner: 'zap', status: 'queued' })],
    });
    const steps = pipelineSteps([s], [finding({ scan_id: 's1' })], []);
    assert.deepEqual(
      steps.map((x) => x.state),
      ['done', 'active', 'waiting', 'waiting', 'waiting', 'waiting', 'waiting', 'waiting', 'waiting'],
    );
    assert.equal(steps[1].detail, '1 of 2 engines running');
    assert.equal(currentStep(steps), 2);
  });

  test('a finished scan: CVSS is partial until every finding is scored, report always waits', () => {
    const s = scan({ id: 's2', status: 'completed', jobs: [job({ scan_id: 's2', scanner: 'nmap', status: 'completed' }), job({ scan_id: 's2', scanner: 'nikto', status: 'completed' })] });
    const fs = [finding({ id: 'a', scan_id: 's2', cvss_score: 7.5 }), finding({ id: 'b', scan_id: 's2', cvss_score: null, ai_cvss_score: null })];
    const steps = pipelineSteps([s], fs, [remediation({ finding_id: 'a' })]);
    const by = Object.fromEntries(steps.map((x) => [x.id, x]));
    assert.equal(by.normalize.state, 'done');
    assert.equal(by.cvss.state, 'partial');
    assert.equal(by.cvss.detail, '1 of 2 scored');
    assert.equal(by.prioritize.state, 'done');
    assert.equal(by.remediate.state, 'partial');
    assert.equal(by.report.state, 'waiting');
  });

  test('engines that were not selected are skipped, not done', () => {
    const steps = pipelineSteps([scan({ id: 's3', status: 'running', jobs: [] })], [], []);
    assert.equal(steps[0].state, 'skipped');
    assert.equal(steps[1].state, 'skipped');
  });
});
