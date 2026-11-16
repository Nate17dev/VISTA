import { useEffect, useState } from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import { bridge } from '@/lib/bridge';
import { VistaMark } from '@/ui';

/** Custom window chrome: the Electron window is frameless. */
export function TitleBar(): JSX.Element {
  const api = bridge();
  const [maximized, setMaximized] = useState(false);
  const [version, setVersion] = useState<string | null>(null);

  useEffect(() => {
    if (!api) return;
    void api.window.isMaximized().then(setMaximized);
    void api.app.info().then((i) => setVersion(i.version));
    return api.window.onStateChange((s) => setMaximized(s.maximized));
  }, [api]);

  return (
    <div className="drag relative z-50 flex h-9 shrink-0 items-center justify-between border-b border-line bg-canvas/90 pl-3.5">
      <div className="flex items-center gap-2">
        <VistaMark size={16} />
        <span className="text-xs font-semibold tracking-[0.22em] text-ink">VISTA</span>
        <span className="hidden font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-faint md:inline">Scan · Understand · Prioritize · Remediate · Verify</span>
        {version && <span className="rounded bg-raised px-1.5 font-mono text-2xs text-ink-faint">v{version}</span>}
      </div>
      {api && (
        <div className="no-drag flex h-full">
          <WindowButton label="Minimize" onClick={api.window.minimize}>
            <Minus className="h-3.5 w-3.5" />
          </WindowButton>
          <WindowButton label={maximized ? 'Restore' : 'Maximize'} onClick={api.window.maximize}>
            {maximized ? <Copy className="h-3 w-3 -scale-x-100" /> : <Square className="h-3 w-3" />}
          </WindowButton>
          <WindowButton label="Close" onClick={api.window.close} danger>
            <X className="h-4 w-4" />
          </WindowButton>
        </div>
      )}
    </div>
  );
}

function WindowButton({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: JSX.Element }): JSX.Element {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex h-full w-11 items-center justify-center text-ink-muted transition-colors ${
        danger ? 'hover:bg-[#e81123] hover:text-white' : 'hover:bg-raised hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}
