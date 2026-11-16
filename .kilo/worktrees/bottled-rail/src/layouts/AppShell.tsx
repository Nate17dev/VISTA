import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { CommandPalette } from './CommandPalette';
import { MobileNavDrawer, MobileTabBar } from './MobileNav';
import { GridField } from '@/components/background/GridField';
import { AmbientField } from '@/components/background/AmbientField';
import { RobotAssistant } from '@/components/robot';
import { useIsMobile } from '@/hooks/useMediaQuery';

/**
 * The persistent application shell: window chrome above, sidebar beside,
 * top bar across, page content inside.
 *
 * Three background layers sit behind it, in order of subtlety: slow ambient
 * light, a static technical grid, and the cursor-reactive node field. The
 * VISTA AI robot flies above all of it.
 */
export function AppShell(): JSX.Element {
  const [navOpen, setNavOpen] = useState(false);
  const isMobile = useIsMobile();
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  // Route changes scroll the content region back to the top — without this the
  // page transition plays while the reader is halfway down the previous screen.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="relative flex h-full min-h-0 overflow-hidden">
      <AmbientField />
      <div className="vista-chrome pointer-events-none absolute inset-0 grid-texture opacity-[0.55]" />
      <GridField className="vista-chrome pointer-events-none absolute inset-0 h-full w-full opacity-80" />
      <div className="vista-chrome pointer-events-none absolute inset-x-0 top-0 h-[280px] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(34,211,238,0.06),transparent_70%)]" />

      <Sidebar className="hidden lg:flex" />

      <div className="relative flex min-w-0 flex-1 flex-col">
        {/* Re-keyed per route, so the bar sweeps once on every navigation. */}
        <div key={`bar-${location.pathname}`} className="vista-route-bar" aria-hidden="true" />
        <TopBar onOpenMobileNav={() => setNavOpen(true)} scrollRef={mainRef} />
        <main ref={mainRef} className="relative min-h-0 flex-1 overflow-y-auto pb-14 md:pb-0">
          {/* Keyed on the path so each screen plays its entrance once. */}
          <div key={location.pathname} className="vista-page">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileNavDrawer open={navOpen} onClose={() => setNavOpen(false)} />
      {isMobile ? <MobileTabBar /> : null}
      <CommandPalette />
      <RobotAssistant />
    </div>
  );
}
