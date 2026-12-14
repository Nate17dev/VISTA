import { useEffect, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Fingerprint } from 'lucide-react';
import { NetworkField } from '@/components/NetworkField';
import { ThreatGlobe } from '@/components/ThreatGlobe';
import { StatusIndicator } from '@/components/StatusIndicator';
import { Button, Input, VistaMark } from '@/ui';
import { useSession } from './session';
import { ScrambleText } from '@/ui/TextFx';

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
    <div className="relative flex flex-1 overflow-hidden font-nav">
      {/* stage: a deep two-colour glow, a faint grid, and the globe */}
      <div className="pointer-events-none absolute inset-0 tech-grid opacity-30 [mask-image:radial-gradient(ellipse_at_62%_50%,black_5%,transparent_65%)]" aria-hidden />
      <div className="pointer-events-none absolute right-[8%] top-1/2 h-[720px] w-[720px] -translate-y-1/2 rounded-full bg-primary/[0.12] blur-[140px]" aria-hidden />
      <div className="pointer-events-none absolute -left-40 -top-20 h-[480px] w-[480px] rounded-full bg-accent/[0.08] blur-[120px]" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-[1400px] items-center gap-8 overflow-y-auto px-8 py-10 sm:px-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-4">
        <section aria-labelledby="hero-title" className="relative z-10 max-w-[560px]">
          <motion.div
            className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/[0.08] py-1 pl-1.5 pr-3.5 text-[11.5px] text-accent"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <span className="rounded-full bg-accent px-2 py-px text-[10px] font-semibold uppercase tracking-[0.08em] text-canvas">Core</span>
            Vulnerability intelligence &amp; security testing
          </motion.div>
          {/* letters rise one by one; a sheen then sweeps across the word */}
          <h1 id="hero-title" aria-label="VISTA" className="title-sheen mt-6 flex font-brand text-[clamp(64px,8.5vw,118px)] font-extrabold leading-[0.95] tracking-[-0.01em] [perspective:600px]">
            {'VISTA'.split('').map((ch, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="inline-block"
                initial={{ opacity: 0, y: 40, rotateX: -70, filter: 'blur(8px)' }}
                animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.8, ease: EASE }}
              >
                {ch}
              </motion.span>
            ))}
          </h1>
          <motion.p
            className="mt-5 font-brand text-[clamp(14px,1.5vw,18px)] font-medium tracking-[0.18em] text-ink-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            {['THINK.', 'DETECT.', 'REMEDIATE.'].map((w, i) => (
              <motion.span
                key={w}
                className={i === 1 ? 'text-accent' : i === 2 ? 'text-ai' : 'text-ink'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + i * 0.15, duration: 0.5, ease: EASE }}
              >
                <ScrambleText text={w} delay={500 + i * 260} duration={520} />{' '}
              </motion.span>
            ))}
          </motion.p>
          <motion.p className="mt-4 max-w-[480px] text-[15px] leading-[24px] text-ink-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.6 }}>
            Scan what you are authorized to test, understand every finding, fix the right thing first, and prove the fix held.
          </motion.p>
          <motion.ul className="mt-6 flex flex-wrap gap-2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.6, ease: EASE }}>
            {[
              ['6', 'scanner engines'],
              ['9', 'stage pipeline'],
              ['AI', 'advisory only'],
            ].map(([k, v]) => (
              <li key={v} className="float-soft flex items-center gap-2 rounded-full border border-line-strong bg-panel/70 px-3.5 py-1.5 text-[12px] text-ink-muted backdrop-blur" style={{ animationDelay: `${v.length * 0.13}s` }}>
                <span className="font-display text-[14px] font-bold text-ink">{k}</span>
                {v}
              </li>
            ))}
          </motion.ul>

        <motion.form
          onSubmit={submit}
          className="glow-border relative mt-8 w-full max-w-[460px] rounded-[22px] bg-panel/85 p-6 shadow-pop backdrop-blur-xl"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.25 }}
          aria-labelledby="gate-title"
        >
          <span className="absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-accent to-transparent" aria-hidden />
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent/25 to-primary/25 text-accent ring-1 ring-accent/30">
              <Fingerprint className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 id="gate-title" className="font-brand text-[17px] font-semibold tracking-[-0.01em] text-ink">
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
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-accent" />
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
        </section>

        <motion.div
          className="relative hidden items-center justify-center lg:flex"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
          aria-hidden
        >
          <ThreatGlobe size={640} className="h-auto w-full max-w-[680px]" />
          <div className="pointer-events-none absolute bottom-[12%] right-[6%] rounded-full border border-line-strong bg-panel/70 px-3.5 py-1.5 text-[11px] leading-[16px] text-ink-muted backdrop-blur">
            <span className="text-[rgb(var(--c-viz))]">●</span> attack paths · <span className="text-ai">●</span> scanners in orbit · drag to spin, click to pulse
          </div>
        </motion.div>
      </div>
    </div>
  );
}
