'use client';

import { useNavigation } from '@/features/navigation';
import { cn } from '@/lib/cn';
import { ChamferPanel } from './ChamferPanel';

/** Bottom-centre chamfered nav bar, synced with the stack navigator. */
export function BottomNav() {
  const { sections, activeIndex, setActive } = useNavigation();
  return (
    <nav aria-label="Primary">
      <ChamferPanel cut={14} className="bg-neon/20" innerClassName="bg-void/90">
        <ul className="flex items-center gap-1 px-3 py-1.5 sm:gap-2 sm:px-5 sm:py-2">
          {sections.map((s, i) => {
            const current = i === activeIndex;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2 px-1.5 py-1 font-mono text-[9px] tracking-[0.16em] transition-colors focus-visible:ring-1 focus-visible:ring-neon focus-visible:outline-none sm:px-2 sm:text-[10px]',
                    current ? 'text-white' : 'text-white/50 hover:text-white',
                  )}
                >
                  <span
                    className={cn(
                      'size-1.5 bg-neon shadow-[0_0_8px_var(--color-neon)] transition-all duration-300',
                      current ? 'scale-100 opacity-100' : 'scale-0 opacity-0',
                    )}
                  />
                  {s.label}
                </button>
              </li>
            );
          })}
        </ul>
      </ChamferPanel>
    </nav>
  );
}
