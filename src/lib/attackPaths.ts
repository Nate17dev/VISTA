import { prioritize, SEVERITY_ORDER } from './priority';
import { groupFixes, isOpen, type FixGroup } from './simulate';
import { portOf } from './surface';
import type { Finding } from './types';

/* ────────────────────────────────────────────────────────────────────
 * Attack paths: findings that are worse together than apart.
 *
 * Fixed rules, no AI and no guessing from titles. A rule names two weaknesses
 * that are known to combine and is matched on what the scanner recorded: CWE
 * numbers, Nuclei tags, and nmap, ZAP and testssl check IDs. A path needs a
 * different open finding for every step, on one host (and one port, where
 * the weaknesses must belong to the same site).
 *
 * A path is possible, not proven: VISTA never tries it. It never links two
 * hosts either, because it does not record which can reach each other.
 * ──────────────────────────────────────────────────────────────────── */

type Test = (f: Finding) => boolean;

const cwe = (...ids: number[]): Test => (f) => f.cwe_ids.some((c) => ids.includes(Number(/^CWE-(\d+)$/i.exec(c)?.[1])));
const tag = (...names: string[]): Test => (f) => f.scanner === 'nuclei' && f.tags.some((t) => names.includes(t.toLowerCase()));
const ref = (scanner: Finding['scanner'], ...refs: string[]): Test => (f) => f.scanner === scanner && refs.includes(f.scanner_ref ?? '');
const any = (...tests: Test[]): Test => (f) => tests.some((t) => t(f));
const all = (...tests: Test[]): Test => (f) => tests.every((t) => t(f));
const atLeast = (severity: Finding['severity']): Test => (f) => SEVERITY_ORDER[f.severity] <= SEVERITY_ORDER[severity];

const DATABASE = ref('nmap', 'mysql', 'ms-sql-s');
const REMOTE = ref('nmap', 'ms-wbt-server', 'vnc', 'telnet');
const SCRIPT = any(cwe(79), tag('xss'));
const RUNS_CODE = all(any(cwe(77, 78, 94, 98, 434, 502, 1336), tag('rce')), atLeast('high'));
const LEAKED_SECRET = any(cwe(256, 260, 312, 522, 527, 530, 540, 798), all(tag('exposure'), tag('config', 'token', 'tokens', 'backup', 'git')));
const SIGN_IN = any(tag('panel', 'login'), REMOTE);
const WEAK_SIGN_IN = any(cwe(307, 521, 1392), tag('default-login'));
// Missing HSTS (ZAP reports CWE-319) lets an attacker keep a visitor on plain HTTP.
const READABLE_TRAFFIC = any(
  cwe(319),
  ref('testssl', 'SSLv2', 'SSLv3', 'heartbleed', 'CCS', 'ROBOT', 'DROWN', 'FREAK', 'LOGJAM', 'RC4', 'cipherlist_NULL', 'cipherlist_aNULL', 'cipherlist_EXPORT', 'cipherlist_LOW'),
);
const TELLS_VERSION = ref('zap', 'plugin 10036', 'plugin 10037');
const KNOWN_FLAW: Test = (f) => f.cve_ids.length > 0 && (f.kev_matches.length > 0 || atLeast('high')(f));

interface Rule {
  id: string;
  outcome: string;
  why: string;
  /** The findings must be on one port (one site), or just on one host. */
  scope: 'port' | 'host';
  steps: { label: string; test: Test }[];
}

export const RULES: Rule[] = [
  {
    id: 'code-to-database',
    outcome: 'Run code on the server, then reach its database',
    why: 'Code running on the server can connect to a database on the same machine, past any outside protection.',
    scope: 'host',
    steps: [{ label: 'Run code on the server', test: RUNS_CODE }, { label: 'Reach the database', test: DATABASE }],
  },
  {
    id: 'request-to-database',
    outcome: 'Use the website to reach a database',
    why: 'A server that can be made to send requests can contact services an attacker cannot reach directly.',
    scope: 'host',
    steps: [{ label: 'Make the server send requests', test: any(cwe(918), tag('ssrf')) }, { label: 'Reach the database', test: DATABASE }],
  },
  {
    id: 'leak-to-sign-in',
    outcome: 'Sign in with leaked secrets',
    why: 'Exposed files can hold passwords or keys, and there is a place on this host to try them.',
    scope: 'host',
    steps: [{ label: 'Read an exposed secret', test: LEAKED_SECRET }, { label: 'Try it where people sign in', test: SIGN_IN }],
  },
  {
    id: 'guess-sign-in',
    outcome: 'Guess the way into an account',
    why: 'The sign-in can be reached, and little stops an attacker from guessing or using a default password.',
    scope: 'host',
    steps: [{ label: 'Find a place to sign in', test: SIGN_IN }, { label: 'Guess a weak or default password', test: WEAK_SIGN_IN }],
  },
  {
    id: 'version-to-exploit',
    outcome: 'Look up and use a known flaw',
    why: 'The server announces its version, which makes it easy to find among targets for a published flaw.',
    scope: 'port',
    steps: [{ label: 'Read the software version', test: TELLS_VERSION }, { label: 'Use a published flaw', test: KNOWN_FLAW }],
  },
  {
    id: 'script-to-session',
    outcome: "Take over a signed-in user's session",
    why: 'A script injected into a page can read the session cookie, because the cookie is not hidden from scripts.',
    scope: 'port',
    steps: [{ label: 'Run a script in a page', test: SCRIPT }, { label: 'Read the session cookie', test: cwe(1004) }],
  },
  {
    id: 'network-to-session',
    outcome: "Read a user's session on a shared network",
    why: 'The cookie can be sent without encryption, and the connection can be read or pushed back to plain HTTP.',
    scope: 'port',
    steps: [{ label: 'Read the traffic', test: READABLE_TRAFFIC }, { label: 'Pick up the cookie', test: cwe(614) }],
  },
  {
    id: 'forged-request',
    outcome: 'Make a signed-in user act without knowing it',
    why: 'Forms accept requests from other sites, and the browser may send the session cookie with them.',
    scope: 'port',
    steps: [{ label: 'Send a request from another site', test: cwe(352) }, { label: 'Have the cookie sent along', test: cwe(1275) }],
  },
];

export interface PathStep {
  label: string;
  /** Any one of these is enough, so all of them must go to close the step. */
  findings: Finding[];
  /** The fixes that close this step, or null when a finding in it has none. */
  fixes: FixGroup[] | null;
}

export interface AttackPath {
  id: string;
  rule: string;
  outcome: string;
  why: string;
  target: string;
  port: number | null;
  steps: PathStep[];
  /** The fewest fixes that break the path: every step is needed, so closing one is enough. */
  breakWith: FixGroup[] | null;
  /** The priority score of the most urgent finding on it. */
  priority: number;
  exploited: boolean;
}

export function findAttackPaths(findings: Finding[]): AttackPath[] {
  // Trivy checks a folder of source code, not a host someone can reach.
  const open = findings.filter((f) => isOpen(f) && f.scanner !== 'trivy' && f.target);
  const fixOf = new Map<string, FixGroup>();
  for (const g of groupFixes(open)) if (g.available) for (const f of g.findings) fixOf.set(f.id, g);

  const byTarget = new Map<string, Finding[]>();
  for (const f of open) byTarget.set(f.target!, [...(byTarget.get(f.target!) ?? []), f]);

  const paths: AttackPath[] = [];
  for (const [target, list] of byTarget) {
    for (const rule of RULES) {
      const scopes: [number | null, Finding[]][] = rule.scope === 'host' ? [[null, list]] : [...new Set(list.map(portOf))].filter((p): p is number => p !== null).map((p) => [p, list.filter((f) => portOf(f) === p)]);
      for (const [port, candidates] of scopes) {
        const used = new Set<string>();
        const steps: PathStep[] = rule.steps.map(({ label, test }) => {
          const matched = candidates.filter((f) => !used.has(f.id) && test(f));
          matched.forEach((f) => used.add(f.id));
          const fixes = matched.map((f) => fixOf.get(f.id));
          return { label, findings: matched, fixes: fixes.some((g) => !g) ? null : [...new Set(fixes as FixGroup[])] };
        });
        if (steps.some((s) => s.findings.length === 0)) continue;
        const involved = steps.flatMap((s) => s.findings);
        const options = steps.flatMap((s) => (s.fixes ? [s.fixes] : [])).sort((a, b) => a.length - b.length);
        paths.push({
          id: `${rule.id}|${target}|${port ?? ''}`,
          rule: rule.id,
          outcome: rule.outcome,
          why: rule.why,
          target,
          port,
          steps,
          breakWith: options[0] ?? null,
          priority: Math.max(...involved.map((f) => prioritize(f).score)),
          exploited: involved.some((f) => f.kev_matches.length > 0),
        });
      }
    }
  }
  const order = new Map(RULES.map((r, i) => [r.id, i]));
  return paths.sort((a, b) => b.priority - a.priority || order.get(a.rule)! - order.get(b.rule)! || a.id.localeCompare(b.id));
}

/** The one fix that breaks the most paths, when it breaks more than one. */
export function bestSingleFix(paths: AttackPath[]): { fix: FixGroup; breaks: number } | null {
  const breaks = new Map<string, { fix: FixGroup; breaks: number }>();
  for (const p of paths) {
    const alone = new Map(p.steps.filter((s) => s.fixes?.length === 1).map((s) => [s.fixes![0].id, s.fixes![0]]));
    for (const [id, fix] of alone) breaks.set(id, { fix, breaks: (breaks.get(id)?.breaks ?? 0) + 1 });
  }
  const best = [...breaks.values()].sort((a, b) => b.breaks - a.breaks || b.fix.priority - a.fix.priority)[0];
  return best && best.breaks > 1 ? best : null;
}

/** Opens the Fix Simulator with these fixes ticked. */
export const simulateLink = (fixes: FixGroup[]): string => `/fix-simulator?${new URLSearchParams(fixes.map((f) => ['fix', f.id])).toString()}`;
