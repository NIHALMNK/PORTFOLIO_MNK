'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { SplashScreen, type SplashScreenProps } from './SplashScreen';

/**
 * Mounts the splash over the app and exposes `useSplash()` → { isPlaying, replay }.
 * Put it in the root layout. The page renders underneath (server-rendered, so
 * it stays SEO-friendly) and is `inert` until the intro finishes.
 *
 *   frequency="always"   play on every full page load (default)
 *   frequency="session"  play once per browser tab session
 */
type SplashContextValue = {
  isPlaying: boolean;
  replay: () => void;
};

const SplashContext = createContext<SplashContextValue | null>(null);

type Props = Omit<SplashScreenProps, 'onComplete'> & {
  children: ReactNode;
  frequency?: 'always' | 'session';
  storageKey?: string;
  /** Extra callback after the splash finishes (analytics, etc.). */
  onComplete?: () => void;
};

const noopSubscribe = () => () => {};

export function SplashProvider({
  children,
  frequency = 'always',
  storageKey = 'splash:seen',
  onComplete,
  ...splashProps
}: Props) {
  // Read sessionStorage without a hydration mismatch (false on the server).
  const seenThisSession = useSyncExternalStore(
    noopSubscribe,
    () => frequency === 'session' && sessionStorage.getItem(storageKey) === '1',
    () => false,
  );
  const [dismissed, setDismissed] = useState(false);
  const [runId, setRunId] = useState(0); // > 0 after a manual replay

  const isPlaying = !dismissed && (runId > 0 || !seenThisSession);

  const handleComplete = useCallback(() => {
    setDismissed(true);
    if (frequency === 'session') sessionStorage.setItem(storageKey, '1');
    onComplete?.();
  }, [frequency, storageKey, onComplete]);

  const replay = useCallback(() => {
    setDismissed(false);
    setRunId((n) => n + 1);
  }, []);

  const value = useMemo(() => ({ isPlaying, replay }), [isPlaying, replay]);

  return (
    <SplashContext.Provider value={value}>
      <div inert={isPlaying}>{children}</div>
      {isPlaying && <SplashScreen key={runId} {...splashProps} onComplete={handleComplete} />}
    </SplashContext.Provider>
  );
}

export function useSplash(): SplashContextValue {
  const ctx = useContext(SplashContext);
  if (!ctx) throw new Error('useSplash must be used inside <SplashProvider>');
  return ctx;
}
