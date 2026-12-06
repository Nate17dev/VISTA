import { useEffect, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Fingerprint } from 'lucide-react';
import { NetworkField } from '@/components/NetworkField';
import { PipelineHero } from '@/components/PipelineHero';
import { StatusIndicator } from '@/components/StatusIndicator';
import { Button, Input, VistaMark } from '@/ui';
import { useSession } from './session';

const BOOTED_KEY = 'vista:booted';
const BOOT_MS = 1400;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Whether this window has already shown the boot animation (reloads skip it). */
export function shouldBoot(motionPref: 'full' | 'reduced'): boolean {
  if (motionPref === 'reduced') return false;
  try {
    return sessionStorage.getItem(BOOTED_KEY) === null;
  } catch {
    return false;
  }
}

/** A short, skippable title card. It never waits on the backend. */
export function BootScreen({ onDone }: { onDone: () => void }): JSX.Element {
  const { backend } = useSession();
  const reduced = useReducedMotion();

  useEffect(() => {
    try {
      sessionStorage.setItem(BOOTED_KEY, '1');
    } catch {
      /* ignore */
    }
    const timer = window.setTimeout(onDone, reduced ? 0 : BOOT_MS);
    const skip = (): void => onDone();
    window.addEventListener('keydown', skip);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', skip);
    };
  }, [onDone, reduced]);

  return (
    <motion.div className="relative flex flex-1 cursor-pointer flex-col items-center justify-center overflow-hidden" onClick={onDone} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <NetworkField className="pointer-events-none absolute inset-0 h-full w-full opacity-60" density={26} />
      <motion.div initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease: EASE }} className="relative">
        <div className="absolute inset-0 -m-8 rounded-full bg-accent/15 blur-3xl" aria-hidden />
        <VistaMark size={72} />
      </motion.div>
      <motion.p className="relative mt-6 font-display text-2xl font-semibold tracking-[0.5em] text-ink" initial={{ opacity: 0, letterSpacing: '0.9em' }} animate={{ opacity: 1, letterSpacing: '0.5em' }} transition={{ delay: 0.15, duration: 0.8, ease: EASE }}>
        VISTA
      </motion.p>
      <motion.p className="relative mt-3 font-mono text-[11px] uppercase tracking-[0.3em] text-accent-soft" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>
        Think · Detect · Remediate
      </motion.p>
      <div className="relative mt-6 h-px w-56 overflow-hidden bg-line-strong">
        <motion.div className="h-full bg-gradient-to-r from-transparent via-accent to-transparent" initial={{ x: '-100%' }} animate={{ x: '100%' }} transition={{ duration: BOOT_MS / 1000, ease: [0.4, 0, 0.2, 1] }} />
      </div>
      <p className="relative mt-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-ink-faint">
        {backend.state === 'starting' ? 'Starting security engine' : backend.state === 'ready' ? 'Security engine ready' : 'Loading console'}
      </p>
    </motion.div>
  );
}

/**
 * The cinematic landing and the operator gate. The "sign in" records who is
 * at the console for the audit trail; it is not authentication (the backend
 * is protected by the desktop shell's per-launch key).
 */
export function LoginScreen(): JSX.Element {
  const { signIn, backend, mode } = useSession();
  const [name, setName] = useState('');
  const [remember, setRemember] = useState(true);
  const valid = /^[\p{L}\p{N} .'_-]{1,60}$/u.test(name.trim());

  const submit = (e: FormEvent): void => {
    e.preventDefault();
    if (valid) signIn(name, remember);
  };

  const status =
    mode === 'offline'
      ? { tone: 'bad' as const, label: 'Engine offline', detail: backend.detail ?? undefined }
      : backend.state === 'ready'
        ? { tone: 'ok' as const, label: 'Engine online', detail: 'The VISTA backend is running on this machine' }
        : { tone: 'accent' as const, label: 'Engine starting', detail: undefined };

  return (
    <div className="relative flex flex-1 overflow-y-auto">
      {/* stage */}
      <div className="pointer-events-none absolute inset-0 tech-grid opacity-40 [mask-image:radial-gradient(ellipse_at_40%_40%,black_10%,transparent_70%)]" aria-hidden />
      <NetworkField className="pointer-events-none absolute inset-0 h-full w-full opacity-70" />
      <div className="pointer-events-none absolute -left-40 top-1/4 h-[520px] w-[520px] rounded-full bg-accent/10 blur-[120px]" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-[1320px] items-center gap-10 px-6 py-10 sm:px-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
        <section aria-labelledby="hero-title">
          <motion.p className="font-mono text-[10.5px] uppercase tracking-[0.24em] text-accent-soft" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
            AI-powered vulnerability analysis, prioritization &amp; remediation
          </motion.p>
          <motion.h1
            id="hero-title"
            className="mt-4 font-display text-[clamp(64px,11vw,148px)] font-semibold leading-[0.86] tracking-[-0.045em] text-ink"
            initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
          >
            VISTA
          </motion.h1>
          <motion.p
            className="mt-5 font-display text-[clamp(18px,2.4vw,26px)] font-semibold tracking-[0.18em] text-ink"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.6 }}
          >
            THINK. <span className="text-accent">DETECT.</span> REMEDIATE.
          </motion.p>
          <motion.p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }}>
            From automated scanning to intelligent vulnerability analysis: scan what you are authorized to test, understand every finding, fix the right
            thing first, and prove the fix held.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.7, ease: EASE }} className="mt-10">
            <PipelineHero />
          </motion.div>
        </section>

        <motion.form
          onSubmit={submit}
          className="card relative w-full max-w-md justify-self-center p-7 lg:justify-self-end"
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.25 }}
          aria-labelledby="gate-title"
        >
          <span className="absolute inset-x-6 -top-px h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" aria-hidden />
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
              <Fingerprint className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 id="gate-title" className="font-display text-lg font-semibold text-ink">
                Operator check-in
              </h2>
              <p className="text-xs text-ink-faint">Every scan, approval and change is recorded under this name.</p>
            </div>
          </div>

          <label className="mt-6 block">
            <span className="mb-1.5 block text-xs font-medium text-ink-muted">Operator name</span>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Raman" autoFocus maxLength={60} autoComplete="name" />
          </label>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-ink-muted">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[#22d3ee]" />
            Remember me on this computer
          </label>

          <Button type="submit" variant="primary" className="mt-6 w-full" disabled={!valid} icon={<ArrowRight className="h-4 w-4" />}>
            Enter command center
          </Button>

          <div className="mt-6 rounded-lg border border-line bg-canvas/50 px-3 py-2.5">
            <StatusIndicator tone={status.tone} label={status.label} live={status.tone === 'accent'} />
            {status.detail && <p className="mt-1 text-2xs leading-relaxed text-ink-faint">{status.detail}</p>}
          </div>
          <p className="mt-4 text-2xs leading-relaxed text-ink-faint">
            This identifies who is at the console; it is not an account sign-in. The backend is protected by the desktop app&apos;s per-launch key, and VISTA
            only scans hosts with a recorded authorization.
          </p>
        </motion.form>
      </div>
    </div>
  );
}
