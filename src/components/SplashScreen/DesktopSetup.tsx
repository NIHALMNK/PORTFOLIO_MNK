'use client';

import { forwardRef } from 'react';
import { COLORS, SCENE_VIEWBOX, SCREEN_RECT, TERMINAL } from './config';

/**
 * Stage 1 + 2: the minimalist line-art desktop rig (CPU, monitor, keyboard,
 * mouse) with an HTML overlay sitting exactly on the monitor glass. The overlay
 * hosts the CRT power-on flash and the "Opening..." loading UI.
 *
 * Glow is done by drawing the same outline twice (a wide, faint stroke under a
 * crisp one) instead of SVG blur filters — it stays cheap while the whole rig
 * is being scaled up 10–20× during the camera zoom.
 */

type Props = {
  /** CRT power-on effect has started. */
  poweredOn: boolean;
  /** "Opening..." + progress bar visible and filling. */
  loading: boolean;
  /** Loading UI fades out to plain dark glass (pre-terminal hand-off). */
  loadingFadedOut: boolean;
  powerOnDuration: number;
  progressDuration: number;
  loadingLabel?: string;
};

const { width: VW, height: VH } = SCENE_VIEWBOX;
const pct = (v: number, total: number) => `${(v / total) * 100}%`;

/** Keyboard key grid, generated once. */
const KEYS = (() => {
  const keys: { x: number; y: number; w: number }[] = [];
  const startX = 265;
  const startY = 381;
  const size = 16;
  const gap = 5;
  for (let row = 0; row < 3; row++) {
    const offset = row * 5;
    const count = 13 - (row === 2 ? 1 : 0);
    for (let i = 0; i < count; i++) {
      keys.push({ x: startX + offset + i * (size + gap), y: startY + row * 13, w: size });
    }
  }
  // bottom row: modifiers + spacebar
  const y = startY + 3 * 13;
  keys.push({ x: startX, y, w: 26 });
  keys.push({ x: startX + 31, y, w: 22 });
  keys.push({ x: startX + 58, y, w: 150 });
  keys.push({ x: startX + 213, y, w: 22 });
  keys.push({ x: startX + 240, y, w: 46 });
  return keys;
})();

/** All outline shapes. Rendered twice via <use> (glow pass + crisp pass). */
function RigShapes() {
  return (
    <g id="splash-rig">
      {/* ---------- CPU tower ---------- */}
      <rect x={70} y={100} width={120} height={270} rx={10} />
      <rect x={84} y={116} width={92} height={38} rx={4} />
      <line x1={92} y1={135} x2={168} y2={135} />
      <line x1={84} y1={170} x2={176} y2={170} />
      <line x1={84} y1={180} x2={176} y2={180} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={104} y1={216 + i * 12} x2={170} y2={216 + i * 12} />
      ))}
      <circle cx={130} cy={336} r={11} />
      <rect x={82} y={370} width={20} height={6} rx={2} />
      <rect x={158} y={370} width={20} height={6} rx={2} />

      {/* ---------- Monitor ---------- */}
      <rect x={225} y={40} width={370} height={245} rx={12} />
      <rect
        x={SCREEN_RECT.x}
        y={SCREEN_RECT.y}
        width={SCREEN_RECT.width}
        height={SCREEN_RECT.height}
        rx={3}
      />
      <path d="M396 285 L392 336 L428 336 L424 285" />
      <rect x={340} y={336} width={140} height={11} rx={5.5} />

      {/* ---------- Keyboard ---------- */}
      <rect x={255} y={372} width={310} height={66} rx={8} />
      {KEYS.map((k, i) => (
        <rect key={i} x={k.x} y={k.y} width={k.w} height={9} rx={2} />
      ))}

      {/* ---------- Mouse ---------- */}
      <rect x={600} y={378} width={38} height={60} rx={19} />
      <line x1={619} y1={378} x2={619} y2={400} />
      <rect x={616} y={385} width={6} height={10} rx={3} />
    </g>
  );
}

const DesktopSetup = forwardRef<HTMLDivElement, Props>(function DesktopSetup(
  {
    poweredOn,
    loading,
    loadingFadedOut,
    powerOnDuration,
    progressDuration,
    loadingLabel = TERMINAL.loadingLabel,
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className="relative"
      style={{
        // Keep the rig's aspect ratio and fit it in both portrait & landscape.
        width: `min(92vw, ${(VW / VH) * 78}vh)`,
        aspectRatio: `${VW} / ${VH}`,
        containerType: 'inline-size',
      }}
    >
      <svg
        viewBox={`0 0 ${VW} ${VH}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <defs>
          <RigShapes />
          <radialGradient id="splash-floor" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={COLORS.outline} stopOpacity="0.16" />
            <stop offset="100%" stopColor={COLORS.outline} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft floor glow + desk line */}
        <ellipse cx={400} cy={448} rx={380} ry={34} fill="url(#splash-floor)" />
        <line
          x1={30}
          y1={448}
          x2={770}
          y2={448}
          stroke={COLORS.outline}
          strokeOpacity={0.25}
          strokeWidth={1}
        />

        {/* Glow pass */}
        <use
          href="#splash-rig"
          fill="none"
          stroke={COLORS.outline}
          strokeWidth={7}
          strokeOpacity={0.12}
        />
        {/* Crisp pass */}
        <use href="#splash-rig" fill={COLORS.fill} fillOpacity={0.55} stroke={COLORS.outline} strokeWidth={1.6} />

        {/* Power LEDs — light up on power-on */}
        <g
          className="transition-opacity duration-500"
          style={{ opacity: poweredOn ? 1 : 0.15 }}
        >
          <rect x={88} y={212} width={4} height={72} rx={2} fill={COLORS.outlineSoft} />
          <rect x={84} y={208} width={12} height={80} rx={6} fill={COLORS.outline} opacity={0.18} />
          <circle cx={130} cy={336} r={4} fill={COLORS.outlineSoft} />
          <circle cx={130} cy={336} r={9} fill={COLORS.outline} opacity={0.25} />
          <circle cx={572} cy={276} r={2.5} fill={COLORS.outlineSoft} />
          <circle cx={572} cy={276} r={6} fill={COLORS.outline} opacity={0.25} />
        </g>
      </svg>

      {/* ---------- HTML overlay sitting exactly on the monitor glass ---------- */}
      <div
        className="absolute overflow-hidden"
        style={{
          left: pct(SCREEN_RECT.x, VW),
          top: pct(SCREEN_RECT.y, VH),
          width: pct(SCREEN_RECT.width, VW),
          height: pct(SCREEN_RECT.height, VH),
          borderRadius: '0.4cqw',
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
          className="absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-300"
          style={{ opacity: loading && !loadingFadedOut ? 1 : 0, gap: '2.2cqw' }}
        >
          <p
            className="font-mono font-semibold tracking-wide"
            style={{
              color: COLORS.outlineSoft,
              fontSize: '3.1cqw',
              textShadow: `0 0 1.2cqw ${COLORS.outline}99`,
            }}
          >
            {loadingLabel}
          </p>
          <div
            className="relative overflow-hidden rounded-full"
            style={{
              width: '62%',
              height: '1.1cqw',
              minHeight: 3,
              background: '#0b2614',
              boxShadow: `inset 0 0 0 1px ${COLORS.outline}55`,
            }}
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

        {/* Final hand-off colour: matches the terminal background exactly */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{ opacity: loadingFadedOut ? 1 : 0, background: COLORS.terminalBg }}
        />

        {/* CRT scanlines + vignette */}
        <div className="splash-scanlines pointer-events-none absolute inset-0" />

        {/* CRT power-on flash: a horizontal line that stretches, then expands vertically */}
        {poweredOn && (
          <div
            className="splash-crt-flash pointer-events-none absolute inset-0"
            style={{ animationDuration: `${powerOnDuration}ms` }}
          />
        )}
      </div>
    </div>
  );
});

export default DesktopSetup;
