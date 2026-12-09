'use client';

import { useEffect, useRef } from 'react';
import { GLOBE, GLOBE_PALETTE, type GlobePalette } from '../config';
import { buildGlobeLayout, drawGlobeFrame, easeOutCubic, type GlobeRow } from '../lib/globe';
import { cn } from '@/lib/cn';

/**
 * Stage 4: rotating typographic globe on a single <canvas>.
 * React owns only the lifecycle; the maths lives in lib/globe (layout, colours,
 * per-frame rendering) so it can be reused or tested without React.
 */
type Props = {
  words: readonly string[];
  /** Runs the expand-in + rotation. The rAF loop only exists while true. */
  active: boolean;
  palette?: GlobePalette;
  revealDuration?: number;
  rotationSpeed?: number;
  /** Static globe, no rotation (prefers-reduced-motion). */
  reducedMotion?: boolean;
  className?: string;
};

export function WordGlobe({
  words,
  active,
  palette = GLOBE_PALETTE,
  revealDuration = GLOBE.revealDuration,
  rotationSpeed = GLOBE.rotationSpeed,
  reducedMotion = false,
  className,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!active || !wrap || !canvas || !ctx || words.length === 0) return;

    // Use the app's font (next/font via the `font-mono` class) with a fallback stack.
    const family = getComputedStyle(canvas).fontFamily || GLOBE.fontFamily;
    let cssW = 1;
    let cssH = 1;
    let dpr = 1;
    let radius = 0;
    let font = '';
    let rows: GlobeRow[] = [];

    const layout = () => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);

      radius = Math.min(Math.min(cssW, cssH) * GLOBE.sizeRatio, GLOBE.maxDiameter) / 2;
      const fontSize = Math.max(GLOBE.minFontSize, Math.min(GLOBE.maxFontSize, radius / 12.5));
      font = `${GLOBE.fontWeight} ${fontSize}px ${family}`;
      ctx.font = font;
      rows = buildGlobeLayout({
        words,
        radius,
        fontSize,
        palette,
        measure: (t) => ctx.measureText(t).width,
      });
    };

    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(wrap);
    // Re-measure once the web font is ready (widths change with the font).
    let cancelled = false;
    // (load() can reject for local fallback faces; the fallback is fine then.)
    document.fonts?.ready
      .then(() => document.fonts.load(font))
      .then(() => !cancelled && layout())
      .catch(() => {});

    let raf = 0;
    let last = performance.now();
    let start: number | null = null;
    let rotation = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      start ??= now;
      if (!reducedMotion) rotation += rotationSpeed * dt;
      const t = reducedMotion ? 1 : Math.min(1, (now - start) / revealDuration);

      drawGlobeFrame(ctx, {
        rows,
        radius,
        cx: cssW / 2,
        cy: cssH / 2,
        dpr,
        font,
        rotation,
        reveal: easeOutCubic(t),
      });
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [active, words, palette, revealDuration, rotationSpeed, reducedMotion]);

  return (
    <div ref={wrapRef} className={cn('relative h-full w-full', className)}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 size-full font-mono"
        role="img"
        aria-label={`Rotating globe of words: ${words.join(', ')}`}
      />
    </div>
  );
}
