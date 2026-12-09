import { angleDelta, damp, hash2 } from '@/lib/math';

/**
 * Concentric HUD rings, drawn on a 2D canvas. Radii are fractions of R.
 * Segmented ("cell") rings light up in a fan pointing at the cursor; every
 * ring rotates slowly, alternating direction.
 */

type CellRing = {
  kind: 'cells';
  r0: number;
  r1: number;
  cells: number;
  speed: number;
  /** Angular half-width (radians) of the cursor fan on this ring. */
  spread: number;
};
type TickRing = { kind: 'ticks'; r: number; count: number; speed: number };
type DashRing = { kind: 'dash'; r: number; dash: number[]; speed: number; width: number };

export type RingDef = CellRing | TickRing | DashRing;

export const RINGS: RingDef[] = [
  { kind: 'dash', r: 0.3, dash: [2, 6], speed: 0.12, width: 1 },
  { kind: 'cells', r0: 0.38, r1: 0.5, cells: 16, speed: 0.045, spread: 0.42 },
  { kind: 'cells', r0: 0.53, r1: 0.66, cells: 22, speed: -0.032, spread: 0.5 },
  { kind: 'cells', r0: 0.69, r1: 0.82, cells: 30, speed: 0.022, spread: 0.58 },
  { kind: 'cells', r0: 0.85, r1: 0.95, cells: 40, speed: -0.016, spread: 0.66 },
  { kind: 'ticks', r: 1.0, count: 144, speed: 0.01 },
  { kind: 'dash', r: 1.1, dash: [60, 14, 4, 14], speed: -0.008, width: 1.2 },
];

/** Bright arc accents that pulse on top of the rings: [radius, start angle, length]. */
const ACCENT_ARCS: [number, number, number][] = [
  [0.665, -2.4, 0.5],
  [0.665, 0.5, 0.35],
  [0.955, 2.1, 0.6],
  [0.955, -0.9, 0.28],
  [0.505, 1.3, 0.4],
];

export type RadarState = {
  /** Smoothed intensity per cell, per cell-ring. */
  cellLevels: Float32Array[];
  time: number;
  /** Smoothed 0–1 "cursor is engaged" factor. */
  engage: number;
  /** Smoothed cursor angle (radians). */
  angle: number;
};

export function createRadarState(): RadarState {
  return {
    cellLevels: RINGS.filter((r): r is CellRing => r.kind === 'cells').map((r) => new Float32Array(r.cells)),
    time: 0,
    engage: 0,
    angle: -Math.PI / 4,
  };
}

type Frame = {
  ctx: CanvasRenderingContext2D;
  cx: number;
  cy: number;
  R: number;
  dt: number;
  /** Cursor position in canvas CSS px, or null when outside. */
  cursor: { x: number; y: number } | null;
  color: string;
  motion: boolean;
};

export function drawRadar(state: RadarState, f: Frame): void {
  const { ctx, cx, cy, R, dt, cursor, color, motion } = f;
  if (motion) state.time += dt;
  const t = state.time;

  // Cursor engagement + angle (smoothed along the shortest path).
  state.engage = damp(state.engage, cursor ? 1 : 0, 3, dt);
  if (cursor) {
    const target = Math.atan2(cursor.y - cy, cursor.x - cx);
    state.angle += angleDelta(state.angle, target) * (1 - Math.exp(-8 * dt));
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  // Radar sweep: a faint conic wedge circling the rings.
  if (typeof ctx.createConicGradient === 'function') {
    const sweep = ctx.createConicGradient(t * 0.35, 0, 0);
    sweep.addColorStop(0, 'rgba(34,255,102,0.07)');
    sweep.addColorStop(0.08, 'rgba(34,255,102,0)');
    sweep.addColorStop(1, 'rgba(34,255,102,0)');
    ctx.fillStyle = sweep;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.97, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
  }

  let cellRing = 0;
  for (const ring of RINGS) {
    const rot = t * ring.speed;

    if (ring.kind === 'dash') {
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = ring.width;
      ctx.setLineDash(ring.dash);
      ctx.lineDashOffset = -rot * R * ring.r;
      ctx.beginPath();
      ctx.arc(0, 0, R * ring.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      continue;
    }

    if (ring.kind === 'ticks') {
      ctx.globalAlpha = 0.22;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < ring.count; i++) {
        const a = rot + (i / ring.count) * Math.PI * 2;
        const long = i % 12 === 0;
        const r0 = R * ring.r;
        const r1 = R * (ring.r + (long ? 0.045 : 0.018));
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      }
      ctx.stroke();
      continue;
    }

    // Cell ring: one batched outline path, then lit cells filled individually.
    const levels = state.cellLevels[cellRing++];
    const step = (Math.PI * 2) / ring.cells;
    const gap = Math.min(0.035, step * 0.12);
    const r0 = R * ring.r0;
    const r1 = R * ring.r1;

    ctx.globalAlpha = 0.11;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < ring.cells; i++) {
      const a0 = rot + i * step + gap;
      const a1 = rot + (i + 1) * step - gap;
      ctx.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1);
      ctx.arc(0, 0, r1, a0, a1);
      ctx.arc(0, 0, r0, a1, a0, true);
      ctx.closePath();
    }
    ctx.stroke();

    const flickerTick = Math.floor(t * 7);
    for (let i = 0; i < ring.cells; i++) {
      const mid = rot + (i + 0.5) * step;
      const d = Math.abs(angleDelta(mid, state.angle));
      let target = Math.max(0, 1 - d / ring.spread);
      target = target > 0 ? Math.pow(target, 0.6) * state.engage : 0;
      // Glitchy flicker: some lit cells drop out briefly.
      if (target > 0 && hash2(i + cellRing * 97, flickerTick) < 0.14) target *= 0.25;
      levels[i] = damp(levels[i], target, target > levels[i] ? 14 : 4, dt);
      if (levels[i] < 0.02) continue;

      const a0 = rot + i * step + gap;
      const a1 = rot + (i + 1) * step - gap;
      ctx.globalAlpha = levels[i] * 0.72;
      ctx.beginPath();
      ctx.arc(0, 0, r1, a0, a1);
      ctx.arc(0, 0, r0, a1, a0, true);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Pulsing accent arcs (rotate with the outer rings).
  ctx.lineCap = 'round';
  ACCENT_ARCS.forEach(([r, start, len], i) => {
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.9));
    ctx.globalAlpha = 0.55 * pulse;
    ctx.lineWidth = 2.5;
    const a = start + t * (i % 2 ? -0.02 : 0.025);
    ctx.beginPath();
    ctx.arc(0, 0, R * r, a, a + len);
    ctx.stroke();
  });

  // Pointer beam: a thin line from the core towards the cursor, with an end marker.
  if (state.engage > 0.02) {
    const a = state.angle;
    const c = Math.cos(a);
    const s = Math.sin(a);
    ctx.globalAlpha = 0.6 * state.engage;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(c * R * 0.32, s * R * 0.32);
    ctx.lineTo(c * R * 1.22, s * R * 1.22);
    ctx.stroke();
    ctx.globalAlpha = 0.9 * state.engage;
    ctx.fillRect(c * R * 1.22 - 3, s * R * 1.22 - 3, 6, 6);
    ctx.beginPath();
    ctx.arc(c * R * 0.32, s * R * 0.32, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.globalAlpha = 1;
}
