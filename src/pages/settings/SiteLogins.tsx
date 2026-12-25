import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { useSiteLogins } from '@/app/data';
import { useSession } from '@/app/session';
import { api, errorMessage } from '@/lib/api';
import { invalidate } from '@/lib/query';
import { Badge, Button, Card, CardHeader, ErrorState, SkeletonRows, useToast } from '@/ui';

/** Site logins for signed-in scans. The login is set in .env; only its name and site are shown. */
export function SiteLoginsSection(): JSX.Element {
  const toast = useToast();
  const { operator } = useSession();
  const query = useSiteLogins();
  const [checking, setChecking] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, string | null>>({});

  if (query.error) return <Card><ErrorState error={query.error} onRetry={query.refresh} /></Card>;
  if (!query.data) return <Card><SkeletonRows rows={4} /></Card>;
  const { logins, expected_path } = query.data;

  const check = async (name: string): Promise<void> => {
    setChecking(name);
    try {
      await api.checkSiteLogin(name, operator ?? undefined);
      setResults((r) => ({ ...r, [name]: null }));
      toast.success(`The login “${name}” works`);
    } catch (err) {
      setResults((r) => ({ ...r, [name]: errorMessage(err) }));
    } finally {
      setChecking(null);
      await invalidate('/api/activity');
    }
  };

  return (
    <Card>
      <CardHeader title="Site logins" subtitle="Let Nuclei and ZAP scan a web app as a signed-in user" icon={<KeyRound className="h-4 w-4" />} />
      <div className="space-y-4 p-5">
        {logins.length === 0 && <p className="text-xs text-ink-muted">No site login is set up.</p>}
        <ul className="space-y-2">
          {logins.map((l) => (
            <li key={l.name} className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-canvas/40 p-4">
              <div className="min-w-0 flex-1 text-xs">
                <p className="flex items-center gap-2 font-medium text-ink">
                  {l.name}
                  {results[l.name] === null && <Badge tone="ok">Works</Badge>}
                </p>
                {l.origin && (
                  <p className="mt-0.5 break-all font-mono text-2xs text-ink-faint">
                    {l.origin} · {l.header} header
                  </p>
                )}
                {l.encrypted === false && <p className="mt-1 text-warn">This site uses http, so the login travels unencrypted.</p>}
                {(l.problem ?? results[l.name]) && <p className="mt-1 text-bad" role="alert">{l.problem ?? results[l.name]}</p>}
              </div>
              {!l.problem && (
                <Button aria-label={`Check the login ${l.name}`} disabled={checking !== null} loading={checking === l.name} onClick={() => void check(l.name)}>
                  Check login
                </Button>
              )}
            </li>
          ))}
        </ul>
        <div className="rounded-xl border border-line bg-canvas/40 p-4 text-xs leading-relaxed text-ink-muted">
          <p className="font-medium text-ink">Add a login</p>
          <ol className="mt-1 list-decimal space-y-1 pl-4">
            <li>Create a test account on the site with only the access you want tested, and sign in to it in your browser.</li>
            <li>In the browser’s developer tools, copy the request’s session cookie or Authorization header.</li>
            <li>
              Add two lines to the .env file and restart VISTA. Replace STAGING with a name of your own.
              <span className="block break-all font-mono text-2xs text-ink-faint">{expected_path}</span>
            </li>
          </ol>
          <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-line bg-canvas p-3 font-mono text-2xs text-ink">
            {"VISTA_LOGIN_STAGING_URL='https://staging.example.com/account'\nVISTA_LOGIN_STAGING_HEADER='Cookie: session=…'"}
          </pre>
          <p className="mt-2">
            Use the address of a page that opens only when signed in: VISTA opens it to check the login before and after each scan. The login is sent only to that site and is
            removed from scan results.
          </p>
        </div>
      </div>
    </Card>
  );
}
