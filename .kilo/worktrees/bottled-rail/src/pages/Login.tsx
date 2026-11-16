import { useState } from 'react';
import type { FormEvent } from 'react';
import { Lock, ShieldCheck, KeyRound, ArrowRight, Fingerprint } from 'lucide-react';
import { VistaMark } from '@/components/common/VistaMark';
import { NetworkCanvas } from '@/components/background/NetworkCanvas';
import { Button, Checkbox, Field, Input, DemoBadge } from '@/components/ui';
import { login } from '@/services/auth.service';
import { useAppState } from '@/hooks/useAppState';

export function Login(): JSX.Element {
  const { setSession } = useAppState();
  const [email, setEmail] = useState('security.engineer@vista-demo.internal');
  const [password, setPassword] = useState('demo-access');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter an email address and password to continue.');
      return;
    }
    setError(null);
    setBusy(true);
    const session = await login(email, password, remember);
    setSession(session);
    setBusy(false);
  };

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden lg:grid-cols-[1.1fr_minmax(420px,0.9fr)]">
      {/* Brand side */}
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-hairline/50 bg-canvas-deep p-10 lg:flex">
        <NetworkCanvas className="absolute inset-0 h-full w-full opacity-70" />
        <div className="pointer-events-none absolute inset-0 grid-texture opacity-50" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_30%_25%,rgba(34,211,238,0.10),transparent_70%)]" />

        <div className="relative flex items-center gap-3">
          <VistaMark size={30} />
          <div>
            <p className="text-[17px] font-semibold tracking-[0.22em] text-ink">VISTA</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-ink-dim">Security Operations Console</p>
          </div>
        </div>

        <div className="relative max-w-lg">
          <h1 className="text-[34px] font-semibold leading-[1.15] tracking-tight text-ink text-balance">
            Find it, understand it, fix it — then prove the fix held.
          </h1>
          <p className="mt-4 text-[14px] leading-relaxed text-ink-muted">
            VISTA runs authorized security testing end to end: discovery and scanning, AI-assisted analysis, risk prioritisation,
            guided remediation, and a verification re-scan that closes the loop with evidence.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-1.5 gap-y-2">
            {['Discover', 'Scan', 'Analyze', 'Prioritize', 'Remediate', 'Verify', 'Report'].map((stage, i, all) => (
              <span key={stage} className="inline-flex items-center gap-1.5">
                <span className="whitespace-nowrap rounded border border-hairline/60 bg-white/[0.03] px-2 py-1 text-[10.5px] text-ink-muted">
                  {stage}
                </span>
                {i < all.length - 1 ? <span className="h-px w-2.5 shrink-0 bg-hairline/60" /> : null}
              </span>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-4 text-[11px] text-ink-dim">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-state-ok" />
            Authorized testing only
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Fingerprint className="h-3.5 w-3.5" />
            Every action audit-logged
          </span>
        </div>
      </div>

      {/* Form side */}
      <div className="relative flex items-center justify-center overflow-y-auto bg-canvas px-6 py-10">
        <div className="pointer-events-none absolute inset-0 grid-texture-fine opacity-30 lg:hidden" />
        <div className="relative w-full max-w-[368px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <VistaMark size={28} />
            <span className="text-[17px] font-semibold tracking-[0.22em] text-ink">VISTA</span>
          </div>

          <h2 className="text-[20px] font-semibold tracking-tight text-ink">Sign in</h2>
          <p className="mt-1.5 text-[13px] text-ink-muted">Use your organisation credentials to reach the console.</p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <Field label="Email" htmlFor="email">
              <Input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </Field>

            <Field
              label="Password"
              htmlFor="password"
              hint={
                <button type="button" className="text-accent transition-colors hover:text-accent-soft" data-cursor="action">
                  Forgot password?
                </button>
              }
            >
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </Field>

            <Checkbox checked={remember} onChange={setRemember} label="Keep me signed in on this device" />

            {error ? (
              <p className="rounded-md border border-sev-critical/30 bg-sev-critical/[0.08] px-3 py-2 text-xs text-sev-critical">
                {error}
              </p>
            ) : null}

            <Button type="submit" variant="primary" size="lg" block loading={busy} iconRight={<ArrowRight className="h-4 w-4" />}>
              Sign in
            </Button>

            <div className="flex items-center gap-3 py-1">
              <span className="h-px flex-1 bg-hairline/50" />
              <span className="text-[10px] uppercase tracking-[0.12em] text-ink-dim">or</span>
              <span className="h-px flex-1 bg-hairline/50" />
            </div>

            <Button type="button" variant="secondary" size="lg" block icon={<KeyRound className="h-4 w-4" />} onClick={submit}>
              Continue with SSO
            </Button>
          </form>

          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-2 rounded-md border border-state-ok/25 bg-state-ok/[0.06] px-3 py-2">
              <Lock className="h-3.5 w-3.5 shrink-0 text-state-ok" />
              <p className="text-[11px] leading-relaxed text-ink-muted">
                <span className="font-medium text-state-ok">Secure connection.</span> TLS 1.3 · certificate pinned · session bound
                to this desktop install.
              </p>
            </div>
            <div className="flex items-center justify-between">
              <p className="text-[10px] leading-relaxed text-ink-dim">
                This build runs against a bundled demo dataset. No target is contacted and no credential leaves the machine.
              </p>
              <DemoBadge className="ml-2 shrink-0" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
