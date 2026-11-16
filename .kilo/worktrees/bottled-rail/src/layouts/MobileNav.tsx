import { NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';
import { NAV_GROUPS, MOBILE_NAV } from './navigation';
import { useAppState } from '@/hooks/useAppState';
import { VistaMark } from '@/components/common/VistaMark';

/** Full navigation drawer for tablet and phone. */
export function MobileNavDrawer({ open, onClose }: { open: boolean; onClose: () => void }): JSX.Element | null {
  const { counts } = useAppState();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[900] lg:hidden">
      <div className="absolute inset-0 animate-fade-in bg-canvas-deep/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative h-full w-[272px] animate-fade-in border-r border-hairline/60 bg-surface-1/95 backdrop-blur-xl">
        <div className="flex h-[52px] items-center justify-between border-b border-hairline/40 px-4">
          <span className="flex items-center gap-2.5">
            <VistaMark size={20} />
            <span className="text-sm font-semibold tracking-[0.18em] text-ink">VISTA</span>
          </span>
          <button onClick={onClose} aria-label="Close navigation" data-cursor="action" className="text-ink-faint hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
        <nav className="h-[calc(100%-52px)] overflow-y-auto px-2 py-3">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-3">
              <p className="eyebrow mb-1.5 px-2">{group.label}</p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const badge = item.badgeKey ? counts[item.badgeKey] : 0;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={onClose}
                        data-cursor="action"
                        className={({ isActive }) =>
                          cn(
                            'flex h-10 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium transition-colors',
                            isActive ? 'bg-accent/[0.1] text-accent' : 'text-ink-muted hover:bg-white/[0.05]',
                          )
                        }
                      >
                        {item.icon}
                        <span className="flex-1">{item.label}</span>
                        {badge > 0 ? <span className="mono rounded bg-white/[0.07] px-1.5 py-px text-[10px]">{badge}</span> : null}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}

/** Persistent bottom bar on phones. */
export function MobileTabBar(): JSX.Element {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-[800] flex h-14 items-stretch border-t border-hairline/60 bg-canvas-deep/95 backdrop-blur-xl md:hidden">
      {MOBILE_NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          data-cursor="action"
          className={({ isActive }) =>
            cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
              isActive ? 'text-accent' : 'text-ink-dim',
            )
          }
        >
          {item.icon}
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
