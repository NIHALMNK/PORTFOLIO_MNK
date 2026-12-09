import { cn } from '@/lib/cn';

/** Three stacked neon chevrons with a cascading wave (hero.css). */
export function ScrollCue({ className }: { className?: string }) {
  return (
    <div className={cn('flex flex-col items-center', className)} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <svg
          key={i}
          viewBox="0 0 24 10"
          className="hero-chevron -mt-0.5 h-2.5 w-6 text-neon"
          style={{ animationDelay: `${i * 0.16}s` }}
        >
          <path d="M2 2l10 6 10-6" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}
