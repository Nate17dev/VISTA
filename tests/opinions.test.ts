import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { differences, enginesOf, opinionsOf, shownOpinion } from '../src/lib/opinions';
import type { AIConfig, Analysis } from '../src/lib/types';

const opinion = (engine: 'main' | 'local', likelihood = 'low', cvss_score: number | null = 5): Analysis =>
  ({ engine, model: engine, analysis: { likelihood, cvss_score } }) as unknown as Analysis;
const main = opinion('main');
const local = opinion('local');

describe('two AI opinions', () => {
  it('assumes one engine until the configuration names two', () => {
    assert.deepEqual(enginesOf(null).map((e) => e.id), ['main']);
    const config = { engines: [{ id: 'main', label: 'Gemini', model: 'g', on_this_machine: false }, { id: 'local', label: 'Local', model: 'l', on_this_machine: true }] } as unknown as AIConfig;
    assert.deepEqual(enginesOf(config).map((e) => e.onThisMachine), [false, true]);
  });

  it('shows the online answer first, and the local one when online just failed', () => {
    assert.equal(shownOpinion([main, local], null, false), main);
    assert.equal(shownOpinion([main, local], null, true), local);
    assert.equal(shownOpinion([main, local], 'main', true), main);
    assert.equal(shownOpinion([local], null, false), local);
    assert.equal(shownOpinion([], null, true), null);
    assert.deepEqual(opinionsOf(main), [main]);
  });

  it('reports a different likelihood or severity band, not small score changes', () => {
    assert.deepEqual(differences(opinion('main', 'low', 5), opinion('local', 'low', 6.9)), []);
    assert.deepEqual(differences(opinion('main', 'low', 6.9), opinion('local', 'high', 7)).map((d) => d.what), ['likelihood', 'CVSS']);
    assert.deepEqual(differences(opinion('main', 'low', null), opinion('local', 'low', 9.8)), []);
  });
});
