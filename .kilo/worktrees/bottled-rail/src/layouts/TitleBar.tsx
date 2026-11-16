import { Minus, Square, X, Copy } from 'lucide-react';
import { useAppInfo, useWindowControls } from '@/hooks/useDesktop';
import { VistaMark } from '@/components/common/VistaMark';
import { cn } from '@/utils/cn';

/**
 * The VISTA window chrome. The frame is removed in the main process, so this
 * strip is the title bar: it carries the mark, the product name, the build
 * version and the window controls, and the whole strip is the drag region.
 */
export function TitleBar(): JSX.Element {
  const { maximized, minimize, toggleMaximize, close, available } = useWindowControls();
  const info = useAppInfo();

  return (
    <div className="drag-region relative z-50 flex h-9 shrink-0 select-none items-center justify-between border-b border-hairline/50 bg-canvas-deep/90 pl-3 backdrop-blur">
      <div className="flex items-center gap-2.5">
        <VistaMark size={15} />
        <span className="text-[12px] font-semibold tracking-[0.16em] text-ink">VISTA</span>
        <span className="hidden text-[11px] text-ink-dim sm:inline">
          Vulnerability Intelligence &amp; Security Testing Assistant
        </span>
      </div>

      <div className="flex items-center">
        {info ? (
          <span className="mono mr-3 hidden text-[10px] text-ink-dim md:inline">
            v{info.version}
            {info.packaged ? '' : ' · dev'}
          </span>
        ) : null}
        {available ? (
          <div className="no-drag flex h-9">
            <WindowButton label="Minimize" onClick={minimize}>
              <Minus className="h-3.5 w-3.5" />
            </WindowButton>
            <WindowButton label={maximized ? 'Restore' : 'Maximize'} onClick={toggleMaximize}>
              {maximized ? <Copy className="h-3 w-3" /> : <Square className="h-3 w-3" />}
            </WindowButton>
            <WindowButton label="Close" onClick={close} danger>
              <X className="h-3.5 w-3.5" />
            </WindowButton>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function WindowButton({
  label,
  onClick,
  children,
  danger,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  danger?: boolean;
}): JSX.Element {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      data-cursor="action"
      className={cn(
        'inline-flex h-9 w-11 items-center justify-center text-ink-faint transition-colors duration-150',
        danger ? 'hover:bg-sev-critical/80 hover:text-white' : 'hover:bg-white/[0.08] hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}
