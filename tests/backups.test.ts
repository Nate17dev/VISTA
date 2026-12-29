import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backupHealth, passwordProblem } from '../src/lib/backups';
import type { Backup } from '../src/lib/types';

const now = Date.parse('2026-12-29T12:00:00Z');
const made = (created_at: string, this_computer = true): Backup => ({ name: 'x', kind: 'auto', created_at, size: 1, this_computer, locked: false });
const state = { available: true, folder: 'E:\\b', error: null, auto: true, backups: [made('2026-12-29T10:00:00Z')] };

test('only a recent backup of this computer counts as good', () => {
  assert.equal(backupHealth(state, now).ok, true);
  assert.equal(backupHealth({ ...state, backups: [made('2026-12-01T10:00:00Z')] }, now).ok, false);
  assert.equal(backupHealth({ ...state, backups: [made('2026-12-29T10:00:00Z', false)] }, now).ok, false);
  assert.equal(backupHealth({ ...state, backups: [] }, now).ok, false);
});

test('a missing drive or a failed backup is said, even when older backups exist', () => {
  assert.match(backupHealth({ ...state, available: false }, now).text, /Connect the drive/);
  assert.match(backupHealth({ ...state, error: 'the disk is full' }, now).text, /disk is full/);
});

test('a password must be long enough and typed the same twice', () => {
  assert.match(passwordProblem('short', 'short') ?? '', /at least 10/);
  assert.match(passwordProblem(' '.repeat(12), ' '.repeat(12)) ?? '', /at least 10/);
  assert.match(passwordProblem('long enough 1', 'long enough 2') ?? '', /different/);
  assert.equal(passwordProblem('long enough 1', 'long enough 1'), null);
});
