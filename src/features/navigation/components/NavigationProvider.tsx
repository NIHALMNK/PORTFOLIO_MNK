'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { SECTIONS, type Section } from '../config/sections';

type NavigationValue = {
  sections: readonly Section[];
  activeIndex: number;
  active: Section;
  /** The section after the active one (wraps around). */
  next: Section;
  setActive: (index: number) => void;
};

const NavigationContext = createContext<NavigationValue | null>(null);

/**
 * Holds the active section. Selecting one also updates the URL hash
 * (#about, ...) without scrolling, so it's ready for real section routing later.
 */
export function NavigationProvider({ children }: { children: ReactNode }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const setActive = useCallback((index: number) => {
    const i = (index + SECTIONS.length) % SECTIONS.length;
    setActiveIndex(i);
    const url = i === 0 ? window.location.pathname : `#${SECTIONS[i].id}`;
    window.history.replaceState(null, '', url);
  }, []);

  const value = useMemo<NavigationValue>(
    () => ({
      sections: SECTIONS,
      activeIndex,
      active: SECTIONS[activeIndex],
      next: SECTIONS[(activeIndex + 1) % SECTIONS.length],
      setActive,
    }),
    [activeIndex, setActive],
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation must be used inside <NavigationProvider>');
  return ctx;
}
