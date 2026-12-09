import { cn } from '@/lib/cn';

/**
 * Green atmospheric mist: a few large blurred blobs drifting slowly with
 * GPU-only transforms (see hero.css). `layer="front"` is a lighter copy that
 * sits in front of the character's body for depth.
 */
export function Atmosphere({ layer = 'back' }: { layer?: 'back' | 'front' }) {
  const front = layer === 'front';
  return (
    <div
      className={cn('pointer-events-none absolute inset-x-0 bottom-0', front ? 'h-[38%]' : 'h-[60%]')}
      aria-hidden="true"
    >
      <div className={cn('hero-mist hero-mist-a', front && 'opacity-50')} />
      <div className={cn('hero-mist hero-mist-b', front && 'opacity-40')} />
      <div className={cn('hero-mist hero-mist-c', front && 'opacity-60')} />
      {/* Fade into the page background at the very bottom */}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-void to-transparent" />
    </div>
  );
}
