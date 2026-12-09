'use client';

import { useEffect, useState } from 'react';
import { TIMELINE, type Timeline } from '../config';

/** Boolean milestones of the intro, switched on in order by the timeline. */
export type SplashFlags = {
  sceneIn: boolean;
  poweredOn: boolean;
  loading: boolean;
  zooming: boolean;
  loadingFadedOut: boolean;
  terminal: boolean;
  sceneGone: boolean;
  skipVisible: boolean;
};

const INITIAL: SplashFlags = {
  sceneIn: false,
  poweredOn: false,
  loading: false,
  zooming: false,
  loadingFadedOut: false,
  terminal: false,
  sceneGone: false,
  skipVisible: false,
};

const FINAL: SplashFlags = {
  sceneIn: true,
  poweredOn: true,
  loading: true,
  zooming: true,
  loadingFadedOut: true,
  terminal: true,
  sceneGone: true,
  skipVisible: true,
};

/** When each flag turns on, derived from the timeline config. */
function schedule(t: Timeline): [keyof SplashFlags, number][] {
  return [
    ['sceneIn', 30],
    ['poweredOn', t.powerOnAt],
    ['loading', t.loadingAt],
    ['zooming', t.zoomAt],
    ['loadingFadedOut', t.loadingFadeOutAt],
    ['terminal', t.terminalAt],
    ['sceneGone', t.terminalAt + t.terminalFadeDuration + 120],
    ['skipVisible', t.skipVisibleAt],
  ];
}

/**
 * Drives stages 1–3 of the intro. With `skipToEnd` (reduced motion) it returns
 * the final state immediately.
 */
export function useSplashTimeline(skipToEnd: boolean, timeline: Timeline = TIMELINE): SplashFlags {
  const [flags, setFlags] = useState<SplashFlags>(INITIAL);

  useEffect(() => {
    if (skipToEnd) return;
    const timers = schedule(timeline).map(([key, at]) =>
      window.setTimeout(() => setFlags((f) => ({ ...f, [key]: true })), at),
    );
    return () => timers.forEach(clearTimeout);
  }, [skipToEnd, timeline]);

  return skipToEnd ? FINAL : flags;
}
