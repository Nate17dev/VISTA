import { useEffect, useState } from 'react';
import { Copy, Minus, Square, X } from 'lucide-react';
import { bridge } from '@/lib/bridge';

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
    <div className="drag relative z-50 flex h-7 shrink-0 items-center justify-between border-b border-line bg-canvas pl-3">
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-semibold tracking-[0.04em] text-ink">VISTA</span>
        <span className="hidden text-[11px] text-ink-muted md:inline" title={version ? `v${version}` : undefined}>
          Vulnerability Intelligence and Security Testing Assistant
        </span>
      </div>
      {api && (
        <div className="no-drag flex h-full">
          <WindowButton label="Minimize" onClick={api.window.minimize}>
            <Minus className="h-3 w-3" strokeWidth={1.5} />
          </WindowButton>
          <WindowButton label={maximized ? 'Restore' : 'Maximize'} onClick={api.window.maximize}>
            {maximized ? <Copy className="h-2.5 w-2.5 -scale-x-100" strokeWidth={1.5} /> : <Square className="h-2.5 w-2.5" strokeWidth={1.5} />}
          </WindowButton>
          <WindowButton label="Close" onClick={api.window.close} danger>
            <X className="h-3 w-3" strokeWidth={1.5} />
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
      className={`flex h-full w-7 items-center justify-center text-ink-muted transition-colors ${
        danger ? 'hover:bg-[#e81123] hover:text-white' : 'hover:bg-raised hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}
