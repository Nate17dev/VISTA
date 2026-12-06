import { createContext, useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** The element in the top bar where the current page's actions render. */
export const TopBarSlotContext = createContext<HTMLElement | null>(null);

/** Renders `children` in the top bar's action area, or in place if there is none. */
export function TopBarActions({ children }: { children: ReactNode }): JSX.Element {
  const slot = useContext(TopBarSlotContext);
  return slot ? createPortal(children, slot) : <>{children}</>;
}
