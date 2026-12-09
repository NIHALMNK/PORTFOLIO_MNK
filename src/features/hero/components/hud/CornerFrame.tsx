/**
 * Viewport chrome: a faint inset frame with brighter chamfered corner brackets
 * and two glowing side rails, like a HUD visor.
 */
function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 140 90" className={`absolute size-[clamp(64px,9vw,140px)] ${className}`} aria-hidden="true">
      <path d="M1 70V20L20 1h110" fill="none" stroke="var(--color-neon)" strokeWidth={1.5} />
      <path d="M8 74V23L23 8h28" fill="none" stroke="var(--color-neon)" strokeOpacity={0.35} strokeWidth={1} />
      <rect x={0} y={78} width={3} height={10} fill="var(--color-neon)" />
    </svg>
  );
}

export function CornerFrame() {
  return (
    <div className="pointer-events-none absolute inset-2 sm:inset-3" aria-hidden="true">
      <div className="absolute inset-0 border border-neon/10 [clip-path:polygon(20px_0,100%_0,100%_calc(100%-20px),calc(100%-20px)_100%,0_100%,0_20px)]" />
      <Corner className="top-0 left-0" />
      <Corner className="top-0 right-0 -scale-x-100" />
      <Corner className="bottom-0 left-0 -scale-y-100" />
      <Corner className="right-0 bottom-0 -scale-100" />
      {/* side rails */}
      <div className="absolute top-[30%] left-0 h-[16%] w-[2px] bg-neon/80 shadow-[0_0_12px_var(--color-neon)]" />
      <div className="absolute top-[30%] right-0 h-[16%] w-[2px] bg-neon/80 shadow-[0_0_12px_var(--color-neon)]" />
    </div>
  );
}
