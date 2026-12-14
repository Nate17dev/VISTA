import { AiProviderName } from '@/components/AiProviderName';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/** Honest progress for a single long AI request: what is happening and for how long. */
export function AiWorking({ label, model }: { label: string; model?: string }): JSX.Element {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="relative overflow-hidden rounded-xl border border-ai/25 bg-ai/[0.05] p-5" role="status">
      <motion.div
        className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-ai/10 to-transparent"
        animate={{ x: ['-100%', '300%'] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        aria-hidden
      />
      <div className="relative flex items-center gap-3">
        <Sparkles className="h-4 w-4 animate-pulse2 text-ai" />
        <div>
          <p className="text-[13px] font-medium text-ink">{label}</p>
          <p className="mt-0.5 text-xs text-ink-faint">
            <AiProviderName />{model ? ` · ${model}` : ''} · {seconds}s
            {seconds >= 20 && ' · larger models can take up to a minute'}
          </p>
        </div>
      </div>
    </div>
  );
}
