import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Tech panel with cut corners (top-left + bottom-right) and a 1px neon border.
 * Border = outer clipped layer in the line colour; fill = inner clipped layer
 * inset by 1px. Pure CSS, scales to any size.
 */
export function ChamferPanel({
  children,
  className,
  innerClassName,
  cut = 12,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  cut?: number;
}) {
  const clip = `polygon(${cut}px 0, 100% 0, 100% calc(100% - ${cut}px), calc(100% - ${cut}px) 100%, 0 100%, 0 ${cut}px)`;
  return (
    <div className={cn('relative bg-neon/30 p-px', className)} style={{ clipPath: clip }}>
      <div className={cn('relative h-full bg-obsidian/85 backdrop-blur-sm', innerClassName)} style={{ clipPath: clip }}>
        {children}
      </div>
    </div>
  );
}
