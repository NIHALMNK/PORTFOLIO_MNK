'use client';

import { useEffect, useRef } from 'react';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { usePointer } from '@/hooks/usePointer';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { HERO_COLORS } from '../../config';
import { heroFocus } from '../../lib/layout';
import { createRadarState, drawRadar } from '../../lib/radar';

/** Full-bleed canvas with the animated concentric HUD rings. */
export function RadarRings({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef(createRadarState());
  const size = useRef({ w: 1, h: 1, dpr: 1 });
  const pointer = usePointer();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      size.current = { w, h, dpr };
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useAnimationFrame((dt) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { w, h, dpr } = size.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { cx, cy, R } = heroFocus(w, h);
    const rect = canvas.getBoundingClientRect();
    drawRadar(state.current, {
      ctx,
      cx,
      cy,
      R,
      dt,
      cursor: pointer.inside ? { x: pointer.clientX - rect.left, y: pointer.clientY - rect.top } : null,
      color: HERO_COLORS.neon,
      motion: !reducedMotion,
    });
  }, active);

  return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />;
}
