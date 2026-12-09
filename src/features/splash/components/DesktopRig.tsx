import { COLORS, SCENE_VIEWBOX, SCREEN_RECT } from '../config';
import { cn } from '@/lib/cn';

/**
 * Minimalist line-art desktop: CPU tower, monitor, keyboard, mouse.
 * Glow comes from drawing the same outline twice (a wide faint stroke under a
 * crisp one) instead of SVG blur filters, so it stays cheap while being
 * scaled 10–20× during the camera zoom.
 */

/** Keyboard key grid, generated once at module load. */
const KEYS = (() => {
  const keys: { x: number; y: number; w: number }[] = [];
  const startX = 265;
  const startY = 381;
  const size = 16;
  const gap = 5;
  for (let row = 0; row < 3; row++) {
    const count = row === 2 ? 12 : 13;
    for (let i = 0; i < count; i++) {
      keys.push({ x: startX + row * 5 + i * (size + gap), y: startY + row * 13, w: size });
    }
  }
  const y = startY + 3 * 13; // bottom row: modifiers + spacebar
  keys.push({ x: startX, y, w: 26 }, { x: startX + 31, y, w: 22 }, { x: startX + 58, y, w: 150 });
  keys.push({ x: startX + 213, y, w: 22 }, { x: startX + 240, y, w: 46 });
  return keys;
})();

function RigShapes() {
  return (
    <g id="splash-rig">
      {/* CPU tower */}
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

      {/* Monitor */}
      <rect x={225} y={40} width={370} height={245} rx={12} />
      <rect {...SCREEN_RECT} rx={3} />
      <path d="M396 285 L392 336 L428 336 L424 285" />
      <rect x={340} y={336} width={140} height={11} rx={5.5} />

      {/* Keyboard */}
      <rect x={255} y={372} width={310} height={66} rx={8} />
      {KEYS.map((k, i) => (
        <rect key={i} x={k.x} y={k.y} width={k.w} height={9} rx={2} />
      ))}

      {/* Mouse */}
      <rect x={600} y={378} width={38} height={60} rx={19} />
      <line x1={619} y1={378} x2={619} y2={400} />
      <rect x={616} y={385} width={6} height={10} rx={3} />
    </g>
  );
}

export function DesktopRig({ poweredOn }: { poweredOn: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${SCENE_VIEWBOX.width} ${SCENE_VIEWBOX.height}`}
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

      {/* Floor glow + desk line */}
      <ellipse cx={400} cy={448} rx={380} ry={34} fill="url(#splash-floor)" />
      <line x1={30} y1={448} x2={770} y2={448} stroke={COLORS.outline} strokeOpacity={0.25} />

      {/* Glow pass, then crisp pass */}
      <use href="#splash-rig" fill="none" stroke={COLORS.outline} strokeWidth={7} strokeOpacity={0.12} />
      <use
        href="#splash-rig"
        fill={COLORS.fill}
        fillOpacity={0.55}
        stroke={COLORS.outline}
        strokeWidth={1.6}
      />

      {/* Power LEDs: light up on power-on */}
      <g className={cn('transition-opacity duration-500', poweredOn ? 'opacity-100' : 'opacity-15')}>
        <rect x={88} y={212} width={4} height={72} rx={2} fill={COLORS.outlineSoft} />
        <rect x={84} y={208} width={12} height={80} rx={6} fill={COLORS.outline} opacity={0.18} />
        <circle cx={130} cy={336} r={4} fill={COLORS.outlineSoft} />
        <circle cx={130} cy={336} r={9} fill={COLORS.outline} opacity={0.25} />
        <circle cx={572} cy={276} r={2.5} fill={COLORS.outlineSoft} />
        <circle cx={572} cy={276} r={6} fill={COLORS.outline} opacity={0.25} />
      </g>
    </svg>
  );
}
