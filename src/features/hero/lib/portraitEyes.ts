import type { EyePainter, EyeShape } from './ledEyes';

type Lit = { x0: number; y0: number; x1: number; y1: number };

/**
 * Blinks the character's ORIGINAL LED eyes (cut from the artwork into a
 * two-cell atlas: left eye | right eye).
 *   open  → the original pixels, squashed vertically while closing/opening
 *   happy → the same LED pixels, masked to a thick  ^  arc
 */
export class PortraitEyePainter implements EyePainter {
  readonly canvas: HTMLCanvasElement;
  readonly pixelated = false;
  private ctx: CanvasRenderingContext2D;
  private lastKey = '';

  constructor(
    private atlas: CanvasImageSource,
    private cell: { width: number; height: number },
    private lit: readonly [Lit, Lit],
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = cell.width * 2;
    this.canvas.height = cell.height;
    this.ctx = this.canvas.getContext('2d')!;
  }

  paint(shape: EyeShape): boolean {
    const key = shape.mode === 'open' ? `o${shape.squash.toFixed(2)}` : 'h';
    if (key === this.lastKey) return false;
    this.lastKey = key;

    const { ctx, cell } = this;
    const { width: w, height: h } = cell;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w * 2, h);

    if (shape.mode === 'open') {
      for (let i = 0; i < 2; i++) {
        const l = this.lit[i];
        const cy = (l.y0 + l.y1) / 2;
        const dh = h * shape.squash;
        ctx.drawImage(this.atlas, i * w, 0, w, h, i * w, cy - (cy * dh) / h, w, dh);
      }
      return true;
    }

    // happy: original pixels, kept only inside a ^ shaped band
    ctx.drawImage(this.atlas, 0, 0, w * 2, h, 0, 0, w * 2, h);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.beginPath();
    for (let i = 0; i < 2; i++) {
      const l = this.lit[i];
      const x0 = i * w + l.x0;
      const x1 = i * w + l.x1;
      const lh = l.y1 - l.y0;
      const base = l.y0 + lh * 0.72;
      ctx.moveTo(x0, base);
      ctx.quadraticCurveTo((x0 + x1) / 2, l.y0 - lh * 0.22, x1, base);
    }
    ctx.lineWidth = (this.lit[0].y1 - this.lit[0].y0) * 0.16;
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    return true;
  }
}
