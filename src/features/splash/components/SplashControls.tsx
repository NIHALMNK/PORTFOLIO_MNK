import { cn } from '@/lib/cn';

/** Small "Skip" pill shown during the intro. */
export function SkipButton({ visible, onClick }: { visible: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'absolute right-4 bottom-4 z-10 rounded-full border border-matrix/25 px-3.5 py-1.5 font-mono text-xs tracking-wider text-matrix-soft/60 transition-all duration-500 hover:border-matrix/60 hover:text-matrix-soft focus-visible:ring-2 focus-visible:ring-matrix/60 focus-visible:outline-none sm:right-6 sm:bottom-6',
        visible ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      Skip ⏭
    </button>
  );
}

/** "Enter Site →" call-to-action, fades in after the globe. */
export function EnterSiteButton({
  visible,
  label,
  onClick,
}: {
  visible: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-2 transition-all duration-700 ease-out sm:bottom-10',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-2.5 opacity-0',
      )}
    >
      <button
        type="button"
        onClick={onClick}
        tabIndex={visible ? 0 : -1}
        className={cn(
          'group rounded-full border border-matrix/50 bg-matrix/10 px-6 py-2.5 font-mono text-sm font-semibold tracking-wide text-matrix-soft shadow-[0_0_24px_-6px_var(--color-matrix)] backdrop-blur-sm transition-all duration-300 hover:border-matrix hover:bg-matrix/20 hover:shadow-[0_0_32px_-4px_var(--color-matrix)] focus-visible:ring-2 focus-visible:ring-matrix focus-visible:outline-none sm:text-base',
          visible && 'pointer-events-auto',
        )}
      >
        {label}{' '}
        <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
      </button>
      <span className="hidden font-mono text-[11px] text-white/30 sm:block">press Enter ↵</span>
    </div>
  );
}
