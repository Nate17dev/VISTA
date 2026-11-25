import { SENSITIVE_PORTS } from './priority';
import type { Finding } from './types';

/* ────────────────────────────────────────────────────────────────────
 * A finding's real-world reachability, for the vulnerability terrain map.
 *
 * VISTA does not track whether a host sits on the public internet (no
 * asset field for it, and no network-path scanner) - so this is never
 * presented as "internet-facing". It is built only from signals VISTA
 * already has: whether the finding was reached over HTTP (a URL means a
 * web scanner - Nuclei or ZAP - actually sent a request and got one back),
 * whether its port is one of the remote-access/data services most often
 * exposed by mistake, and the asset's declared environment. 0 = least
 * reachable signal, 10 = most.
 * ──────────────────────────────────────────────────────────────────── */

const ENVIRONMENT_WEIGHT: Record<string, number> = { production: 2, staging: 1, lab: 0 };

export function exposureScore(f: Finding): number {
  let score = 1; // a finding exists at all - some signal was reachable to report it
  if (f.url) score += 5; // an HTTP request completed, not just a closed-port guess
  if (f.port !== null && SENSITIVE_PORTS.has(f.port)) score += 3;
  if (f.environment) score += ENVIRONMENT_WEIGHT[f.environment] ?? 0;
  return Math.min(10, score);
}

export const EXPOSURE_EXPLANATION =
  'Not a literal "on the internet" flag - VISTA has no network-path data for that. Built from real signals: an HTTP response (Nuclei/ZAP), a sensitive port, and the environment.';
