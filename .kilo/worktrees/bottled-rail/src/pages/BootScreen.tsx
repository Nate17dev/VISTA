import { useEffect, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';
import { VistaMark } from '@/components/common/VistaMark';
import { useAppInfo } from '@/hooks/useDesktop';

const STEPS = [
  { label: 'Loading application shell', ms: 420 },
  { label: 'Verifying security environment', ms: 520 },
  { label: 'Restoring workspace preferences', ms: 380 },
  { label: 'Connecting scanner engines', ms: 560 },
  { label: 'Preparing security intelligence', ms: 440 },
];

/**
 * Startup sequence for the desktop application: VISTA.exe → initialization →
 * environment check → console. It runs once per launch and hands off to the
 * router as soon as the last step lands.
 */
export function BootScreen({ onDone }: { onDone: () => void }): JSX.Element {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const info = useAppInfo();

  useEffect(() => {
    if (step >= STEPS.length) {
      setLeaving(true);
      const t = window.setTimeout(onDone, 380);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setStep((s) => s + 1), STEPS[step].ms);
    return () => window.clearTimeout(t);
  }, [step, onDone]);

  const progress = Math.round((step / STEPS.length) * 100);

  return (
    <div
      className={cn(
        'relative flex h-full flex-col items-center justify-center overflow-hidden bg-canvas transition-opacity duration-300',
        leaving && 'opacity-0',
      )}
    >
      <div className="pointer-events-none absolute inset-0 grid-texture opacity-60" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_45%_at_50%_45%,rgba(34,211,238,0.10),transparent_70%)]" />

      <div className="relative flex flex-col items-center">
        <div className="relative">
          <span className="absolute inset-0 -m-6 rounded-full border border-accent/20 animate-pulse-ring motion-optional" />
          <VistaMark size={62} />
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-[0.3em] text-ink">VISTA</h1>
        <p className="mt-2 text-[11px] uppercase tracking-[0.22em] text-ink-faint">
          Vulnerability Intelligence &amp; Security Testing Assistant
        </p>

        <p className="mt-9 text-[13px] text-ink-muted">Initializing Security Intelligence…</p>

        <div className="mt-4 h-[3px] w-[320px] overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent transition-[width] duration-300 ease-swift"
            style={{ width: `${Math.max(6, progress)}%` }}
          />
        </div>

        <ul className="mt-7 w-[320px] space-y-1.5">
          {STEPS.map((s, i) => (
            <li
              key={s.label}
              className={cn(
                'flex items-center gap-2.5 text-[11px] transition-colors duration-300',
                i < step ? 'text-ink-muted' : i === step ? 'text-accent' : 'text-ink-dim/60',
              )}
            >
              {i < step ? (
                <Check className="h-3 w-3 text-state-ok" />
              ) : i === step ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <span className="h-3 w-3 rounded-full border border-current opacity-40" />
              )}
              {s.label}
            </li>
          ))}
        </ul>
      </div>

      <p className="mono absolute bottom-6 text-[10px] text-ink-dim">
        VISTA {info ? `v${info.version}` : ''} · desktop build · demo dataset
      </p>
    </div>
  );
}
