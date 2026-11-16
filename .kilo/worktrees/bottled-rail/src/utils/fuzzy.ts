/* ────────────────────────────────────────────────────────────────────
 * Subsequence matching for the command palette.
 *
 * "vwp" should find "Vulnerabilities · Web Portal" and "crit sql" should find
 * the critical SQL injection finding, without either query being a literal
 * substring of anything. Scoring rewards the things that make a match feel
 * intentional — a run of adjacent characters, a hit at the start of a word,
 * a short target — so the result the user meant lands at the top rather than
 * simply appearing somewhere in a list.
 *
 * Returns -1 when the query is not a subsequence of the text at all.
 * ──────────────────────────────────────────────────────────────────── */

const BOUNDARY = /[\s\-_/·.:@#]/;

export function fuzzyScore(query: string, text: string): number {
  if (!query) return 0;
  const q = query.toLowerCase();
  const t = text.toLowerCase();

  // A literal run is always the strongest signal available.
  const literal = t.indexOf(q);
  if (literal !== -1) {
    const atStart = literal === 0 ? 40 : BOUNDARY.test(t[literal - 1] ?? '') ? 28 : 0;
    return 100 + atStart + q.length * 4 - Math.min(literal, 30) - Math.min(t.length / 12, 8);
  }

  let score = 0;
  let cursor = 0;
  let previousHit = -2;

  for (const char of q) {
    if (char === ' ') continue; // spaces only separate the fragments
    const hit = t.indexOf(char, cursor);
    if (hit === -1) return -1;

    if (hit === previousHit + 1)
      score += 8; // adjacency reads as a real match
    else score -= Math.min(hit - cursor, 6); // distance costs, but is capped

    if (hit === 0) score += 12;
    else if (BOUNDARY.test(t[hit - 1] ?? '')) score += 9; // start of a word

    previousHit = hit;
    cursor = hit + 1;
  }

  // Shorter targets matched the query with less slack, so they rank higher.
  return score + 10 - Math.min(t.length / 10, 9);
}

/** Best score across several fields, each with its own weight. */
export function fuzzyBest(query: string, fields: { text: string; weight: number }[]): number {
  let best = -1;
  for (const field of fields) {
    const raw = fuzzyScore(query, field.text);
    if (raw === -1) continue;
    best = Math.max(best, raw * field.weight);
  }
  return best;
}
