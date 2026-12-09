import { AudioToggle } from '@/features/audio';
import { HERO_CONTENT } from '../../config';
import { BrandMark } from './BrandMark';

/** Logo · MULTIDISCIPLINARY · AUDIO */
export function TopBar() {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-7 pt-9 sm:px-12 sm:pt-12">
      <div data-intro-hud className="pointer-events-auto">
        <BrandMark name={HERO_CONTENT.brand} />
      </div>
      <div data-intro-hud className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-5 md:flex">
        <span className="h-px w-[12vw] max-w-48 bg-gradient-to-r from-transparent to-white/30" />
        <span className="font-mono text-[10px] tracking-[0.5em] text-white/70">{HERO_CONTENT.eyebrow}</span>
        <span className="h-px w-[12vw] max-w-48 bg-gradient-to-l from-transparent to-white/30" />
      </div>
      <div data-intro-hud className="pointer-events-auto">
        <AudioToggle />
      </div>
    </header>
  );
}
