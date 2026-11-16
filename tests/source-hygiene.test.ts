/* Source files must be clean UTF-8: no byte-order mark and no mojibake.
 * A tool that reads UTF-8 as Windows-1252 and writes it back turns "·" into
 * "Â·" and "→" into "â†’" - visible in the UI, invisible to the type checker. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const MOJIBAKE = /Â[ -¿]|â€|Ã[\u0080-¿]/;

function* files(dir: string): Generator<string> {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* files(full);
    else if (/\.(tsx?|css|html)$/.test(entry.name)) yield full;
  }
}

test('renderer and shell sources have no BOM and no mojibake', () => {
  const problems: string[] = [];
  for (const dir of ['src', 'electron']) {
    for (const file of files(path.join(ROOT, dir))) {
      const bytes = fs.readFileSync(file);
      if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) problems.push(`${file}: BOM`);
      const lines = bytes.toString('utf8').split('\n');
      lines.forEach((line, i) => MOJIBAKE.test(line) && problems.push(`${file}:${i + 1}: ${line.trim().slice(0, 80)}`));
    }
  }
  assert.deepEqual(problems, []);
});
