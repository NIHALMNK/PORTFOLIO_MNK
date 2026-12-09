'use client';

import { useEffect, useEffectEvent } from 'react';

/** Esc skips at any time; Enter continues once `canContinue` is true. */
export function useSplashKeyboard(onExit: () => void, canContinue: boolean): void {
  const handleKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape' || (e.key === 'Enter' && canContinue)) onExit();
  });

  useEffect(() => {
    const listener = (e: KeyboardEvent) => handleKey(e);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}
