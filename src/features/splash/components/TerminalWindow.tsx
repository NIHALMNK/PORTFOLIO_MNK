import type { ReactNode } from 'react';
import { COLORS } from '../config';

/**
 * Stage 3: full-screen terminal window (presentational). The typing state
 * comes from useTypewriter; `children` renders as the command's output.
 */
type Props = {
  title: string;
  prompt: string;
  /** The part of the command typed so far. */
  typed: string;
  /** Enter has been pressed: the cursor moves to a fresh line. */
  entered: boolean;
  children?: ReactNode;
};

function BlockCursor() {
  return (
    <span
      className="splash-cursor ml-px inline-block h-[1.15em] w-[0.6em] align-[-0.15em]"
      style={{ background: COLORS.prompt }}
      aria-hidden="true"
    />
  );
}

export function TerminalWindow({ title, prompt, typed, entered, children }: Props) {
  return (
    <div className="flex h-full w-full flex-col" style={{ background: COLORS.terminalBg }}>
      {/* Title bar */}
      <div
        className="relative flex h-9 shrink-0 items-center border-b border-white/5 px-3 sm:h-10 sm:px-4"
        style={{ background: COLORS.terminalBar }}
      >
        <div className="flex gap-2" aria-hidden="true">
          <span className="size-3 rounded-full bg-[#ff5f57]/80" />
          <span className="size-3 rounded-full bg-[#febc2e]/80" />
          <span className="size-3 rounded-full bg-[#28c840]/80" />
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
        <p className="break-all whitespace-pre-wrap">
          <span style={{ textShadow: `0 0 8px ${COLORS.prompt}55` }}>{prompt}</span>
          <span style={{ color: COLORS.typed }}>{typed}</span>
          {!entered && <BlockCursor />}
        </p>
        {entered && (
          <p className="h-[1.6em]">
            <BlockCursor />
          </p>
        )}

        {/* Command output (the globe). Bottom padding leaves room for the CTA. */}
        <div className="relative min-h-0 flex-1 pb-20 sm:pb-24">{children}</div>
      </div>
    </div>
  );
}
