/* Rewrites analysis-cases.json with the app's current answers:
 *   npx tsx tests/shared/make-cases.ts
 * Run it only after a deliberate change to the rules, and review the diff: the
 * backend test then shows whether the reports still agree. */
import { writeFileSync } from 'node:fs';
import { finding } from '../fixtures';
import type { Finding } from '../../src/lib/types';
import { analyse } from './analyse';

let seed = 20261226;
const next = (n: number): number => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
const pick = <T,>(list: readonly T[]): T => list[Math.floor(next(1000003) % list.length)];
const some = <T,>(list: readonly T[], chance: number): T[] => list.filter(() => next(100003) % 100 < chance);

const { id: _id, ...defaults } = finding({ target: 'shop.test', job_id: null });
const CWES = ['CWE-78', 'CWE-79', 'CWE-1004', 'CWE-614', 'CWE-319', 'CWE-352', 'CWE-1275', 'CWE-918', 'CWE-307', 'CWE-522', 'cwe-79', 'CWE-790'];
const TAGS = ['panel', 'login', 'default-login', 'exposure', 'GIT', 'config', 'xss', 'rce', 'ssrf', 'tech'];

const one = (i: number): Partial<Finding> & { id: string } => {
  const scanner = pick(['nuclei', 'zap', 'nmap', 'testssl', 'nikto', 'trivy'] as const);
  const severity = pick(['critical', 'high', 'medium', 'low', 'info', 'unclassified'] as const);
  const cve = `CVE-2099-${next(4)}`;
  const base = {
    id: `f${i}`, scanner, sources: [scanner], severity, title: pick(['Zeta check', 'alpha check', 'Évident', 'Header - missing', 'Header_missing']),
    cvss_score: pick([null, null, 9.8, 7.25, 5.35, 3.1, 0]), environment: pick(['production', 'staging', 'lab', null] as const),
    verify_status: pick(['UNVERIFIED', 'UNVERIFIED', 'UNVERIFIED', 'STILL_DETECTED', 'FIXED'] as const),
  };
  if (scanner === 'trivy') {
    const fixed = next(10) > 2;
    return { ...base, port: null, cve_ids: [cve], description: `${pick(['lodash', '@a/b'])} ${pick(['1.0.0', 'unknown version'])} in ${pick(['web/package-lock.json', 'my app/yarn.lock'])} is affected by ${cve}.`,
      remediation: fixed ? 'Upgrade it.' : 'No fixed version of it is listed yet.' };
  }
  const port = pick([443, 443, 8080, 3306, null]);
  const both = next(5) === 0;
  return {
    ...base, port, url: port === null ? pick([null, 'https://shop.test/a', 'http://shop.test:8080/b', 'http://[::1]/']) : null,
    sources: both ? [scanner, 'nikto'] : [scanner], cve_ids: both || next(4) === 0 ? [cve, ...(next(3) === 0 ? ['cve-2099-9'] : [])] : [],
    cwe_ids: scanner === 'nmap' ? [] : some(CWES, 12), tags: scanner === 'nuclei' ? some(TAGS, 18) : [],
    template_id: scanner === 'nuclei' ? pick(['t-1', 't-2', null]) : null, matcher_name: pick([null, 'm']),
    scanner_ref: scanner === 'nmap' ? pick(['mysql', 'ms-sql-s', 'vnc', 'ssh']) : scanner === 'zap' ? pick(['plugin 10036', 'plugin 2', null]) : scanner === 'testssl' ? pick(['SSLv3', 'TLS1', 'RC4']) : null,
    remediation: pick([null, 'Do this.', 'Do that.']),
    kev_matches: next(12) === 0 ? [{ cve_id: cve }] as unknown as Finding['kev_matches'] : [],
    epss: next(5) === 0 ? { cve_id: cve, epss: pick([0.05, 0.1, 0.49, 0.5, 0.97]), percentile: 0.9 } as Finding['epss'] : null,
  };
};

// The last 40 also carry accepted risks and false alarms.
const decided = (f: ReturnType<typeof one>): ReturnType<typeof one> => {
  const kind = pick([null, null, 'accepted', 'false_alarm'] as const);
  return kind ? { ...f, decision: { kind } as Finding['decision'] } : f;
};
const cases = Array.from({ length: 100 }, (_, n) => {
  const findings = Array.from({ length: 1 + next(14) }, (_, i) => (n < 60 ? one(i) : decided(one(i))));
  return { findings, expected: analyse(findings.map((p) => ({ ...defaults, ...p }) as Finding)) };
});
writeFileSync('tests/shared/analysis-cases.json', `${JSON.stringify({ defaults, cases }).replace(/\{"findings"/g, '\n{"findings"')}\n`);
const paths = cases.flatMap((c) => (c.expected as { paths: { id: string }[] }).paths.map((p) => p.id.split('|')[0]));
console.log(cases.length, 'cases,', paths.length, 'paths,', new Set(paths).size, 'different rules');
