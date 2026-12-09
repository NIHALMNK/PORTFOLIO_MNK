'use client';

import { pad2, useNavigation } from '@/features/navigation';

/** Bottom-right "01 /05 · HOME · RF // +25.0 M" readout. */
export function SectionReadout() {
  const { activeIndex, active, sections } = useNavigation();
  return (
    <div className="font-mono leading-tight" aria-live="polite">
      <p className="text-lg font-semibold text-neon drop-shadow-[0_0_8px_var(--color-neon)] sm:text-xl">
        {pad2(activeIndex + 1)}
        <span className="ml-1 text-[10px] font-normal text-white/50">/{pad2(sections.length)}</span>
      </p>
      <p className="mt-0.5 text-[9px] tracking-[0.18em] text-white sm:text-[10px]">{active.label}</p>
      <p className="mt-0.5 text-[8px] tracking-[0.18em] text-white/40 sm:text-[9px]">RF // {active.rf}</p>
    </div>
  );
}
