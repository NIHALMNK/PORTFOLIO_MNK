'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { pad2, useNavigation } from '@/features/navigation';
import { cn } from '@/lib/cn';
import { StackGlyph } from './StackGlyph';

gsap.registerPlugin(useGSAP);

const GAP_CLOSED = 6; // px between layers when collapsed (the compact icon)
const GAP_OPEN = 46; // px between layers when expanded
const PLANE = 46; // px side of each (pre-rotation) square plane

/**
 * Isometric stack of section "plates". Collapsed it's a compact glowing icon;
 * on hover / focus / tap it fans upward into a queue with labels on the left.
 * Each plate highlights on hover and selects its section on click.
 *
 * Plates are flat squares rotated into isometric space (rotateX 60°,
 * rotateZ -45°). Stacking happens in screen space (translateY), which looks
 * identical to stacking along the isometric up-axis and keeps the labels flat.
 */
export function StackNavigator({ className }: { className?: string }) {
  const { sections, activeIndex, setActive } = useNavigation();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const n = sections.length;

  useGSAP(
    () => {
      const layers = gsap.utils.toArray<HTMLElement>('[data-layer]');
      const labels = gsap.utils.toArray<HTMLElement>('[data-label]');
      const y = (i: number) => -(n - 1 - i) * (open ? GAP_OPEN : GAP_CLOSED);
      if (first.current) {
        first.current = false;
        gsap.set(layers, { y });
        gsap.set(labels, { autoAlpha: 0, x: 14 });
        return;
      }
      gsap.to(layers, {
        y,
        duration: open ? 0.7 : 0.45,
        ease: open ? 'expo.out' : 'power3.inOut',
        stagger: { each: 0.05, from: open ? 'end' : 'start' },
        overwrite: true,
      });
      gsap.to(labels, {
        autoAlpha: open ? 1 : 0,
        x: open ? 0 : 14,
        duration: open ? 0.45 : 0.2,
        delay: open ? 0.15 : 0,
        stagger: { each: 0.05, from: 'end' },
        overwrite: true,
      });
    },
    { scope: root, dependencies: [open, n] },
  );

  // Tap outside closes it (touch devices have no mouseleave).
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [open]);

  return (
    <div
      ref={root}
      data-open={open}
      className={cn('relative h-[72px] w-[92px]', className)}
      // Hover only for real mice: touch fires pointer/mouse "leave" right after a tap.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      {/* Invisible hit area so the gaps between expanded plates keep the hover. */}
      <div
        className={cn('absolute right-0 bottom-0 w-[260px]', open ? 'block' : 'hidden')}
        style={{ height: (n - 1) * GAP_OPEN + 72 }}
        aria-hidden="true"
      />

      <nav aria-label="Section stack">
        {sections.map((s, i) => {
          const current = i === activeIndex;
          return (
            <button
              key={s.id}
              type="button"
              data-layer
              onClick={() => (open ? setActive(i) : setOpen(true))}
              aria-label={`${pad2(i + 1)} ${s.label}`}
              aria-current={current ? 'page' : undefined}
              className="group absolute right-0 bottom-0 flex h-[72px] w-[92px] items-center justify-center outline-none"
              style={{ zIndex: n - i }}
            >
              {/* plate thickness (a darker copy a few px lower) */}
              <span className="iso-plane absolute translate-y-[5px] border border-neon/25 bg-void" style={{ width: PLANE, height: PLANE }} />
              <span
                className={cn(
                  'iso-plane relative grid place-items-center border transition-colors duration-300',
                  current
                    ? 'border-neon bg-neon/85 text-void shadow-[0_0_22px_var(--color-neon)]'
                    : 'border-neon/45 bg-obsidian/80 text-neon/70 group-hover:border-neon group-hover:bg-neon/15 group-hover:text-neon group-focus-visible:border-neon',
                )}
                style={{ width: PLANE, height: PLANE }}
              >
                <svg viewBox="0 0 60 60" className="size-[80%]" aria-hidden="true">
                  <StackGlyph glyph={s.glyph} />
                </svg>
              </span>

              <span
                data-label
                className={cn(
                  'pointer-events-none absolute right-full mr-1 flex items-baseline gap-2 bg-void/70 px-1.5 py-0.5 font-mono text-[11px] tracking-[0.18em] whitespace-nowrap backdrop-blur-[2px] transition-colors sm:text-xs',
                  current ? 'text-neon' : 'text-white/60 group-hover:text-white',
                )}
              >
                <span className="text-[9px] text-white/35">{pad2(i + 1)}</span>
                {s.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
