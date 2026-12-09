import { COLORS, SCENE_VIEWBOX, SCREEN_RECT } from '../config';

/**
 * HTML layer sitting exactly on the monitor glass: CRT power-on flash,
 * "Opening..." label and progress bar. Sizes use container-query units (cqw)
 * so the UI scales with the rig on any viewport.
 */

type Props = {
  poweredOn: boolean;
  loading: boolean;
  loadingFadedOut: boolean;
  powerOnDuration: number;
  progressDuration: number;
  label: string;
};

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

export function MonitorScreen({
  poweredOn,
  loading,
  loadingFadedOut,
  powerOnDuration,
  progressDuration,
  label,
}: Props) {
  return (
    <div
      className="absolute overflow-hidden rounded-[0.4cqw]"
      style={{
        left: pct(SCREEN_RECT.x, SCENE_VIEWBOX.width),
        top: pct(SCREEN_RECT.y, SCENE_VIEWBOX.height),
        width: pct(SCREEN_RECT.width, SCENE_VIEWBOX.width),
        height: pct(SCREEN_RECT.height, SCENE_VIEWBOX.height),
        background: COLORS.screenOff,
      }}
    >
      {/* Powered-on glass */}
      <div
        className="absolute inset-0 transition-opacity"
        style={{
          opacity: poweredOn ? 1 : 0,
          transitionDuration: `${powerOnDuration * 0.4}ms`,
          transitionDelay: `${powerOnDuration * 0.55}ms`,
          background: `radial-gradient(120% 90% at 50% 40%, #06240f 0%, ${COLORS.screenOn} 55%, #010703 100%)`,
        }}
      />

      {/* Loading UI */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-[2.2cqw] transition-opacity duration-300"
        style={{ opacity: loading && !loadingFadedOut ? 1 : 0 }}
      >
        <p
          className="font-mono text-[3.1cqw] font-semibold tracking-wide"
          style={{ color: COLORS.outlineSoft, textShadow: `0 0 1.2cqw ${COLORS.outline}99` }}
        >
          {label}
        </p>
        <div
          className="relative h-[1.1cqw] min-h-[3px] w-[62%] overflow-hidden rounded-full bg-[#0b2614]"
          style={{ boxShadow: `inset 0 0 0 1px ${COLORS.outline}55` }}
          role="progressbar"
          aria-label="Loading"
        >
          <div
            className="absolute inset-0 origin-left rounded-full"
            style={{
              transform: `scaleX(${loading ? 1 : 0})`,
              transition: `transform ${progressDuration}ms cubic-bezier(0.45, 0.05, 0.25, 1)`,
              background: `linear-gradient(90deg, #22c55e, ${COLORS.outline} 60%, ${COLORS.outlineSoft})`,
              boxShadow: `0 0 1cqw ${COLORS.outline}`,
            }}
          />
        </div>
      </div>

      {/* Hand-off colour: matches the terminal background exactly */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{ opacity: loadingFadedOut ? 1 : 0, background: COLORS.terminalBg }}
      />

      <div className="splash-scanlines pointer-events-none absolute inset-0" />

      {/* CRT power-on: a horizontal line that stretches, then expands vertically */}
      {poweredOn && (
        <div
          className="splash-crt-flash pointer-events-none absolute inset-0"
          style={{ animationDuration: `${powerOnDuration}ms` }}
        />
      )}
    </div>
  );
}
