'use client';

import { useEffect, useState } from 'react';

type Options = {
  text: string;
  /** Start typing once true. */
  active: boolean;
  /** Show the finished state immediately (reduced motion). */
  instant?: boolean;
  startDelay: number;
  /** Average per-character delay; ±40% jitter is added so it feels human. */
  charDelay: number;
  /** Pause after the last character before "Enter" is pressed. */
  enterPause: number;
};

/** Auto-typing effect. `entered` flips true when the simulated Enter is pressed. */
export function useTypewriter({ text, active, instant = false, startDelay, charDelay, enterPause }: Options) {
  const [count, setCount] = useState(0);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!active || instant) return;
    const timers: number[] = [];
    let t = startDelay;
    for (let i = 1; i <= text.length; i++) {
      t += charDelay * (0.6 + Math.random() * 0.8);
      timers.push(window.setTimeout(() => setCount(i), t));
    }
    timers.push(window.setTimeout(() => setEntered(true), t + enterPause));
    return () => timers.forEach(clearTimeout);
  }, [active, instant, text, startDelay, charDelay, enterPause]);

  return instant
    ? { typed: text, entered: true }
    : { typed: text.slice(0, count), entered };
}
