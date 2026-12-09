'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useSplash } from './SplashProvider';

/** Client island that restarts the intro. Safe to drop into server components. */
export function ReplaySplashButton({
  className,
  children = '↺ Replay intro',
}: {
  className?: string;
  children?: ReactNode;
}) {
  const { replay } = useSplash();
  return (
    <button
      type="button"
      onClick={replay}
      className={cn(
        'rounded-full border border-matrix/40 px-5 py-2 font-mono text-sm text-matrix-soft transition hover:bg-matrix/10 focus-visible:ring-2 focus-visible:ring-matrix focus-visible:outline-none',
        className,
      )}
    >
      {children}
    </button>
  );
}
