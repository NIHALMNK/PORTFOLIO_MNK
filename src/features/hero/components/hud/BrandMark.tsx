import Image from 'next/image';
import { cn } from '@/lib/cn';
import logo from '../../../../../public/brand/mnk-logo.png';

/**
 * MNK helmet logo + wordmark.
 * The image is cut from art/mnk-logo-source.webp by scripts/build_logo.py.
 */
export function BrandMark({ name, className }: { name: string; className?: string }) {
  return (
    <a href="#" className={cn('group flex items-center gap-2', className)} aria-label={`${name}, home`}>
      <Image
        src={logo}
        alt=""
        priority
        className="h-7 w-auto drop-shadow-[0_0_6px_rgb(34_255_102/0.45)] transition-transform duration-300 group-hover:-translate-y-px sm:h-8"
      />
      <span className="font-display text-sm font-black tracking-wide text-white [font-stretch:115%] sm:text-[15px]">
        {name}
      </span>
    </a>
  );
}
