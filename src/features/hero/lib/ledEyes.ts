/**
 * Pixel-LED eye texture source (2D canvas, no React / three dependency).
 * Draws a grid of glowing "pixels" in one of two shapes:
 *   open  → square panel, slightly rounded (squashable vertically for blinks)
 *   happy → upward arc  ^
 * A blink = squash closed → hold ^ → reopen.
 */

const GRID = 16; // pixels per side
const SIZE = 128; // canvas px
const CELL = SIZE / GRID;

export type EyeShape = { mode: 'open'; squash: number } | { mode: 'happy' };

/** Anything that can draw the eyes for a given blink shape into a canvas. */
export interface EyePainter {
  readonly canvas: HTMLCanvasElement;
  /** true → sample the texture with nearest filtering (crisp LED pixels). */
  readonly pixelated: boolean;
  /** Redraws if the shape changed; returns true when the canvas changed. */
  paint(shape: EyeShape): boolean;
}

export class LedEyePainter implements EyePainter {
  readonly canvas: HTMLCanvasElement;
  readonly pixelated = true;
  private ctx: CanvasRenderingContext2D;
  private lastKey = '';

  constructor(
    private color = '#b8ff3a',
    private hot = '#f1ffd0',
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = SIZE;
    this.ctx = this.canvas.getContext('2d')!;
  }

  /** Redraws only if the shape changed. Returns true when the canvas changed. */
  paint(shape: EyeShape): boolean {
    const key = shape.mode === 'open' ? `o${shape.squash.toFixed(2)}` : 'h';
    if (key === this.lastKey) return false;
    this.lastKey = key;

    const { ctx } = this;
    ctx.clearRect(0, 0, SIZE, SIZE);
    for (let gy = 0; gy < GRID; gy++) {
      for (let gx = 0; gx < GRID; gx++) {
        // u, v in [-1, 1], v pointing up
        const u = ((gx + 0.5) / GRID) * 2 - 1;
        const v = 1 - ((gy + 0.5) / GRID) * 2;
        const level = shape.mode === 'open' ? openEye(u, v, shape.squash) : happyEye(u, v);
        if (level <= 0) continue;
        // Scanline shimmer: alternate rows slightly dimmer.
        const row = gy % 2 ? 0.82 : 1;
        ctx.globalAlpha = level * row;
        ctx.fillStyle = level > 0.97 ? this.hot : this.color;
        const pad = 1.1;
        ctx.fillRect(gx * CELL + pad, gy * CELL + pad, CELL - pad * 2, CELL - pad * 2);
      }
    }
    ctx.globalAlpha = 1;
    return true;
  }
}

/** Near-square panel with softly rounded corners, hotter in the middle. */
function openEye(u: number, v: number, squash: number): number {
  const hw = 0.84;
  const hh = 0.92 * Math.max(0.08, squash);
  const r = Math.min(0.16, hh);
  const dx = Math.max(Math.abs(u) - (hw - r), 0);
  const dy = Math.max(Math.abs(v) - (hh - r), 0);
  if (Math.hypot(dx, dy) > r) return 0;
  return 0.72 + 0.28 * (1 - Math.hypot(u / hw, v / 0.92) / 1.42);
}

/** Happy arc: a thick upside-down parabola  ^ */
function happyEye(u: number, v: number): number {
  if (Math.abs(u) > 0.78) return 0;
  const curve = 0.18 - 0.85 * u * u;
  const d = Math.abs(v - curve);
  return d < 0.2 ? 1 - d * 1.5 : 0;
}

/** Soft radial glow sprite drawn once (used behind each eye). */
export function createGlowCanvas(color = '184,255,58'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${color},0.9)`);
  g.addColorStop(0.35, `rgba(${color},0.35)`);
  g.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return c;
}

/**
 * Blink timeline. `progress` 0→1 over the blink:
 *   0.00–0.18 squash closed, 0.18–0.82 hold ^ ^, 0.82–1.00 reopen.
 */
export function blinkShape(progress: number): EyeShape {
  if (progress <= 0 || progress >= 1) return { mode: 'open', squash: 1 };
  if (progress < 0.18) return { mode: 'open', squash: quant(1 - progress / 0.18) };
  if (progress < 0.82) return { mode: 'happy' };
  return { mode: 'open', squash: quant((progress - 0.82) / 0.18) };
}

/** Quantize so we don't re-upload the texture every frame. */
const quant = (v: number) => Math.round(v * 8) / 8;
