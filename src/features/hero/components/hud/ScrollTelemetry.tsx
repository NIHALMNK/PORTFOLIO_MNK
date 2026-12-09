'use client';

import { useEffect, useRef } from 'react';
import { useNavigation } from '@/features/navigation';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { clamp, damp } from '@/lib/math';
import { HERO_CONTENT } from '../../config';

/**
 * Bottom-left telemetry: "000%  NEXT // ABOUT  SCROLL 00000 / 75438".
 * The hero doesn't scroll, so wheel / touch / arrow keys drive a *virtual*
 * scroll value that eases toward its target. Digits are written straight to
 * the DOM each frame (no React re-renders).
 */
export function ScrollTelemetry() {
  const { next } = useNavigation();
  const pctRef = useRef<HTMLSpanElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const v = useRef({ target: 0, value: 0, shown: -1 });
  const max = HERO_CONTENT.scrollMax;

  useEffect(() => {
    const add = (delta: number) => {
      v.current.target = clamp(v.current.target + delta, 0, max);
    };
    const onWheel = (e: WheelEvent) => add(e.deltaY * 6);
    let lastY = 0;
    const onTouchStart = (e: TouchEvent) => (lastY = e.touches[0].clientY);
    const onTouchMove = (e: TouchEvent) => {
      add((lastY - e.touches[0].clientY) * 12);
      lastY = e.touches[0].clientY;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') add(2500);
      if (e.key === 'ArrowUp' || e.key === 'PageUp') add(-2500);
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKey);
    };
  }, [max]);

  useAnimationFrame((dt) => {
    const s = v.current;
    s.value = damp(s.value, s.target, 4, dt);
    const n = Math.round(s.value);
    if (n === s.shown) return;
    s.shown = n;
    if (pctRef.current) pctRef.current.textContent = String(Math.round((n / max) * 100)).padStart(3, '0');
    if (countRef.current) countRef.current.textContent = String(n).padStart(5, '0');
  });

  return (
    <div className="font-mono leading-tight" aria-hidden="true">
      <p className="text-lg font-semibold text-neon drop-shadow-[0_0_8px_var(--color-neon)] sm:text-xl">
        <span ref={pctRef}>000</span>
        <span className="ml-0.5 text-[10px] text-white/60">%</span>
      </p>
      <p className="mt-0.5 text-[9px] tracking-[0.18em] text-white/80 sm:text-[10px]">
        NEXT <span className="text-white/40">{'//'}</span> <span className="text-white">{next.label}</span>
      </p>
      <p className="mt-0.5 text-[8px] tracking-[0.18em] text-white/40 sm:text-[9px]">
        SCROLL <span ref={countRef}>00000</span> / {max}
      </p>
    </div>
  );
}
