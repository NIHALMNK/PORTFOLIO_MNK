'use client';

import { useId, useRef } from 'react';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { usePointer } from '@/hooks/usePointer';
import { damp } from '@/lib/math';
import { cn } from '@/lib/cn';

/**
 * Giant brushed-metal word with a smoky cursor distortion.
 *
 * Layers (stacked in the same box):
 *   1. glow   – static neon halo behind the letters
 *   2. metal  – brushed chrome text; a mask punches holes where the cursor
 *               (and its short trail) passes
 *   3. wire   – neon outline + smoky glow, visible only inside those holes and
 *               warped by an SVG feTurbulence/feDisplacementMap filter whose
 *               strength follows cursor speed
 * When the cursor leaves, the holes shrink to nothing and the word settles
 * back to solid metal; masks and filters are then switched off entirely.
 */

const TRAIL = 6; // number of trailing mask blobs (the "smoke tail")

type Props = {
  text: string;
  className?: string;
  /** Pauses the effect loop (e.g. while the splash plays). */
  active?: boolean;
};

export function DistortedTitle({ text, className, active = true }: Props) {
  const filterId = `smoke-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const wrapRef = useRef<HTMLSpanElement>(null);
  const metalRef = useRef<HTMLSpanElement>(null);
  const wireRef = useRef<HTMLSpanElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const pointer = usePointer();

  const fx = useRef({
    trail: Array.from({ length: TRAIL }, () => ({ x: -9999, y: -9999 })),
    radius: 0,
    strength: 0,
    shown: false,
    t: 0,
  });

  useAnimationFrame((dt) => {
    const wrap = wrapRef.current;
    const metal = metalRef.current;
    const wire = wireRef.current;
    if (!wrap || !metal || !wire) return;
    const s = fx.current;
    s.t += dt;

    const rect = wrap.getBoundingClientRect();
    const baseR = rect.height * 0.5;
    const lx = pointer.clientX - rect.left;
    const ly = pointer.clientY - rect.top;
    const near =
      pointer.inside &&
      lx > -baseR && lx < rect.width + baseR &&
      ly > -baseR && ly < rect.height + baseR;

    // Head of the trail follows the cursor; each blob chases the one before it.
    const head = s.trail[0];
    if (head.x < -9000) {
      s.trail.forEach((p) => ((p.x = lx), (p.y = ly)));
    }
    const prevX = head.x;
    const prevY = head.y;
    head.x = damp(head.x, lx, 22, dt);
    head.y = damp(head.y, ly, 22, dt);
    for (let i = 1; i < TRAIL; i++) {
      s.trail[i].x = damp(s.trail[i].x, s.trail[i - 1].x, 13 - i, dt);
      s.trail[i].y = damp(s.trail[i].y, s.trail[i - 1].y, 13 - i, dt);
    }
    const speed = Math.hypot(head.x - prevX, head.y - prevY) / Math.max(dt, 1e-3);

    s.radius = damp(s.radius, near ? baseR : 0, near ? 6 : 3, dt);
    s.strength = damp(s.strength, near ? Math.min(1, 0.25 + speed / 1400) : 0, 4, dt);

    if (s.radius < 0.75) {
      if (s.shown) {
        metal.style.maskImage = metal.style.webkitMaskImage = '';
        metal.style.maskComposite = '';
        metal.style.setProperty('-webkit-mask-composite', '');
        wire.style.visibility = 'hidden';
        s.shown = false;
      }
      return;
    }

    const blobs = s.trail.map((p, i) => {
      const r = s.radius * (1 - i * 0.12);
      return `radial-gradient(circle ${r.toFixed(1)}px at ${p.x.toFixed(1)}px ${p.y.toFixed(1)}px, #000 ${(r * 0.3).toFixed(1)}px, rgba(0,0,0,.55) ${(r * 0.62).toFixed(1)}px, transparent ${r.toFixed(1)}px)`;
    });
    const reveal = blobs.join(',');
    // metal = full − union(blobs): top "full" layer subtracts the blobs below it.
    const cut = `linear-gradient(#000,#000),${reveal}`;
    const ops = ['subtract', ...blobs.map(() => 'add')].join(',');
    const webkitOps = ['source-out', ...blobs.map(() => 'source-over')].join(',');

    metal.style.maskImage = metal.style.webkitMaskImage = cut;
    metal.style.maskComposite = ops;
    metal.style.setProperty('-webkit-mask-composite', webkitOps);
    wire.style.maskImage = wire.style.webkitMaskImage = reveal;
    wire.style.visibility = 'visible';
    s.shown = true;

    // Smoky warp: animated turbulence, stronger while the cursor moves fast.
    const f = 0.012 + Math.sin(s.t * 0.9) * 0.003;
    turbRef.current?.setAttribute('baseFrequency', `${f.toFixed(4)} ${(f * 3.2).toFixed(4)}`);
    dispRef.current?.setAttribute('scale', (8 + s.strength * 38).toFixed(1));
  }, active);

  return (
    <span ref={wrapRef} className={cn('relative inline-block select-none', className)} aria-hidden="true">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id={filterId} x="-10%" y="-30%" width="120%" height="160%">
          <feTurbulence ref={turbRef} type="fractalNoise" baseFrequency="0.012 0.04" numOctaves={2} seed={7} />
          <feDisplacementMap ref={dispRef} in="SourceGraphic" scale="8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <span className="hero-glow-text absolute inset-0" aria-hidden="true">
        {text}
      </span>
      <span ref={metalRef} className="hero-metal relative block" aria-hidden="true">
        {text}
      </span>
      <span
        ref={wireRef}
        className="hero-wire absolute inset-0"
        style={{ filter: `url(#${filterId})`, visibility: 'hidden' }}
        aria-hidden="true"
      >
        {text}
      </span>
    </span>
  );
}
