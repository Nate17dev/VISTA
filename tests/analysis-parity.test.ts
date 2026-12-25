/* The app and the backend's reports must give the same answers. The backend
 * checks the same file in backend/tests/test_analysis.py. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import type { Finding } from '../src/lib/types';
import { analyse } from './shared/analyse';

const { defaults, cases } = JSON.parse(readFileSync('tests/shared/analysis-cases.json', 'utf8')) as { defaults: Finding; cases: { findings: Partial<Finding>[]; expected: unknown }[] };

test('the app gives the shared answers', () => {
  assert.ok(cases.length >= 50);
  cases.forEach((c, i) => assert.deepEqual(JSON.parse(JSON.stringify(analyse(c.findings.map((f) => ({ ...defaults, ...f }))))), c.expected, `case ${i}`));
});
