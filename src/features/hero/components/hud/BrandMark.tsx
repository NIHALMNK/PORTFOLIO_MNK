import { cn } from '@/lib/cn';

/** NIHAL-MNK hex logo + wordmark. */
export function BrandMark({ name, className }: { name: string; className?: string }) {
  return (
    <a href="#" className={cn('group flex items-center gap-2.5', className)} aria-label={`${name}, home`}>
      <svg viewBox="0 0 40 40" className="size-8 text-neon drop-shadow-[0_0_6px_var(--color-neon)] sm:size-9" aria-hidden="true">
        <path d="M20 2 36 11v18l-16 9-16-9V11z" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinejoin="round" />
        <path
          d="M20 8.5 30.5 14.5v11L20 31.5 9.5 25.5v-11z"
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.35}
          strokeWidth={1}
        />
        <path
          d="M12.5 26V14l7.5 7 7.5-7v12"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.6}
          strokeLinecap="square"
          strokeLinejoin="miter"
          className="transition-transform duration-300 group-hover:-translate-y-px"
        />
      </svg>
      <span className="font-display text-[15px] font-black tracking-wide text-white [font-stretch:115%] sm:text-lg">
        {name}
      </span>
    </a>
  );
}
