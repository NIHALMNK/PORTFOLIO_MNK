'use client';

import { useEffect, useRef } from 'react';
import { usePointer } from '@/hooks/usePointer';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { damp } from '@/lib/math';
import { CURSOR_CONFIG as CFG } from '../config';

const INTERACTIVE = 'a, button, [role="button"], input, select, textarea, label, summary';

/**
 * Replaces the mouse pointer with a neon circle that follows the cursor.
 * It grows over clickable elements and squeezes on press. Only on devices with
 * a precise hovering pointer (mouse / trackpad); touch screens are untouched,
 * and the system cursor stays if JavaScript doesn't run.
 */
export function CustomCursor() {
  const pointer = usePointer();
  const ringRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: -100, y: -100, ready: false });

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const root = document.documentElement;
    const apply = () => root.classList.toggle('custom-cursor', fine.matches);
    apply();
    fine.addEventListener('change', apply);

    const ring = ringRef.current;
    const over = (e: PointerEvent) => {
      const hit = e.target instanceof Element && e.target.closest(INTERACTIVE);
      ring?.toggleAttribute('data-hover', Boolean(hit));
    };
    const down = () => ring?.setAttribute('data-down', '');
    const up = () => ring?.removeAttribute('data-down');
    window.addEventListener('pointerover', over, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    return () => {
      fine.removeEventListener('change', apply);
      root.classList.remove('custom-cursor');
      window.removeEventListener('pointerover', over);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, []);

  useAnimationFrame((dt) => {
    const ring = ringRef.current;
    if (!ring) return;
    const p = pos.current;
    if (!p.ready && pointer.inside) {
      // first movement: appear right under the pointer, no fly-in
      p.x = pointer.clientX;
      p.y = pointer.clientY;
      p.ready = true;
    }
    p.x = damp(p.x, pointer.clientX, CFG.follow, dt);
    p.y = damp(p.y, pointer.clientY, CFG.follow, dt);
    ring.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    ring.style.opacity = pointer.inside ? '1' : '0';
  });

  return (
    <div ref={ringRef} className="custom-cursor-ring" aria-hidden="true">
      <span style={{ width: CFG.size, height: CFG.size }} />
    </div>
  );
}
