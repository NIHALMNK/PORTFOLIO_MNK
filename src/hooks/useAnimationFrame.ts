'use client';

import { useEffect, useEffectEvent } from 'react';

/**
 * Runs `callback(dt, now)` every animation frame while `active`.
 * dt is in seconds, capped at 50ms so tab switches don't cause jumps.
 */
export function useAnimationFrame(callback: (dt: number, now: number) => void, active = true): void {
  const onFrame = useEffectEvent(callback);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      onFrame(dt, now);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}
