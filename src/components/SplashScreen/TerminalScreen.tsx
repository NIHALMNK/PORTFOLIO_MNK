'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { COLORS, TERMINAL, TIMELINE } from './config';

/**
 * Stage 3: full-screen terminal window. Auto-types `command` after the prompt
 * with a blinking block cursor, pauses, then "presses Enter" (calls onEnter).
 * `children` is rendered in the body below the prompt (the globe goes there).
 */

type Props = {
  /** Start typing once true. */
  active: boolean;
  /** Skip the typing animation and show the final state (reduced motion). */
  instant?: boolean;
  title?: string;
  prompt?: string;
  command?: string;
  onEnter?: () => void;
  children?: ReactNode;
};

export default function TerminalScreen({
  active,
  instant = false,
  title = TERMINAL.title,
  prompt = TERMINAL.prompt,
  command = TERMINAL.command,
  onEnter,
  children,
}: Props) {
  const [typed, setTyped] = useState(instant ? command.length : 0);
  const [entered, setEntered] = useState(instant);

  useEffect(() => {
    if (!active || instant) return;
    const timers: number[] = [];
    let t = TIMELINE.typingDelay;
    for (let i = 1; i <= command.length; i++) {
      // ±40% jitter so it feels like a human typing
      t += TIMELINE.charDelay * (0.6 + Math.random() * 0.8);
      timers.push(window.setTimeout(() => setTyped(i), t));
    }
    timers.push(
      window.setTimeout(() => {
        setEntered(true);
        onEnter?.();
      }, t + TIMELINE.enterPause),
    );
    return () => timers.forEach(clearTimeout);
    // onEnter intentionally omitted: we only want to schedule typing once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, instant, command]);

  useEffect(() => {
    if (instant) onEnter?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instant]);

  const cursor = (
    <span
      className="splash-cursor ml-px inline-block align-[-0.15em]"
      style={{ width: '0.6em', height: '1.15em', background: COLORS.prompt }}
      aria-hidden="true"
    />
  );

  return (
    <div className="flex h-full w-full flex-col" style={{ background: COLORS.terminalBg }}>
      {/* Title bar */}
      <div
        className="relative flex h-9 shrink-0 items-center border-b border-white/5 px-3 sm:h-10 sm:px-4"
        style={{ background: COLORS.terminalBar }}
      >
        <div className="flex gap-2">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]/80" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]/80" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]/80" />
        </div>
        <p className="pointer-events-none absolute inset-x-0 text-center font-mono text-[11px] tracking-wide text-white/40 sm:text-xs">
          {title}
        </p>
      </div>

      {/* Body */}
      <div
        className="relative flex min-h-0 flex-1 flex-col px-3 pt-3 font-mono text-[13px] leading-relaxed sm:px-5 sm:pt-4 sm:text-base"
        style={{ color: COLORS.prompt }}
      >
        <p className="whitespace-pre-wrap break-all" aria-label={`${prompt}${command}`}>
          <span style={{ color: COLORS.prompt, textShadow: `0 0 8px ${COLORS.prompt}55` }}>
            {prompt}
          </span>
          <span className="text-[#e5ffe9]">{command.slice(0, typed)}</span>
          {!entered && cursor}
        </p>
        {entered && <p className="h-[1.6em]">{cursor}</p>}

        {/* Output area (globe) */}
        <div className="relative min-h-0 flex-1 pb-20 sm:pb-24">{children}</div>
      </div>
    </div>
  );
}
