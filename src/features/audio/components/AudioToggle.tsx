'use client';

import { useRef } from 'react';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';
import { damp } from '@/lib/math';
import { cn } from '@/lib/cn';
import { useAmbientAudio } from '../hooks/useAmbientAudio';

const W = 22;
const H = 11;
const POINTS = 28;

/**
 * "~ AUDIO •" toggle. The icon is a sine wave redrawn every frame:
 * it glides between a living wave (on) and a flat line (muted), and gets a
 * little livelier with the actual audio level.
 */
export function AudioToggle({ className }: { className?: string }) {
  const { enabled, toggle, level } = useAmbientAudio();
  const pathRef = useRef<SVGPathElement>(null);
  const amp = useRef(0.25);
  const phase = useRef(0);

  useAnimationFrame((dt) => {
    // Idle "breathing" wave even when muted, so the icon never looks dead.
    const target = enabled ? 0.75 + level() * 0.6 : 0.08;
    amp.current = damp(amp.current, target, 5, dt);
    phase.current += dt * (enabled ? 7 : 2);
    let d = '';
    for (let i = 0; i <= POINTS; i++) {
      const t = i / POINTS;
      const envelope = Math.sin(t * Math.PI); // taper the ends
      const y =
        H / 2 -
        Math.sin(t * Math.PI * 3 + phase.current) * envelope * amp.current * (H / 2 - 1.5) -
        Math.sin(t * Math.PI * 7 - phase.current * 1.7) * envelope * amp.current * 1.2;
      d += `${i ? 'L' : 'M'}${(t * W).toFixed(2)} ${y.toFixed(2)}`;
    }
    pathRef.current?.setAttribute('d', d);
  });

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute ambient audio' : 'Play ambient audio'}
      className={cn(
        'group flex items-center gap-2 font-mono text-[9px] tracking-[0.2em] text-white/80 transition hover:text-white focus-visible:ring-1 focus-visible:ring-neon focus-visible:outline-none sm:text-[10px]',
        className,
      )}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="overflow-visible" aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          className="text-neon drop-shadow-[0_0_4px_var(--color-neon)]"
        />
      </svg>
      AUDIO
      <span
        className={cn(
          'size-1 rounded-full transition',
          enabled ? 'bg-neon shadow-[0_0_8px_var(--color-neon)]' : 'bg-white/30',
        )}
      />
    </button>
  );
}
