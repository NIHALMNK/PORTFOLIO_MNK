import type { GlobeRow } from './layout';

export type GlobeFrame = {
  rows: GlobeRow[];
  /** Full-size globe radius (CSS px). */
  radius: number;
  /** Canvas centre (CSS px). */
  cx: number;
  cy: number;
  dpr: number;
  font: string;
  /** Current rotation (radians). */
  rotation: number;
  /** Eased reveal progress, 0 → 1. */
  reveal: number;
};

/**
 * Draws one frame. Each word is projected onto the sphere:
 *   x = ringRadius · sin(lon + rotation)
 *   z = cos(lat) · cos(lon + rotation)      (1 = facing you, 0 = rim)
 * Back-facing words are skipped; front words are foreshortened horizontally and
 * get dimmer and smaller towards the rim. There's no outline ring: the circle
 * is defined only by the clipped text and a soft inner shade.
 */
export function drawGlobeFrame(ctx: CanvasRenderingContext2D, f: GlobeFrame): void {
  const { rows, radius, cx, cy, dpr, rotation, reveal } = f;
  const canvas = ctx.canvas;
  const scale = 0.12 + 0.88 * reveal; // the globe expands from its centre
  const R = radius * scale;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Circular mask
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.beginPath();
  ctx.arc(cx, cy, R + 1, 0, Math.PI * 2);
  ctx.clip();

  ctx.font = f.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const row of rows) {
    // Rows switch on from the equator outwards while revealing.
    const rowReveal = Math.min(1, Math.max(0, (reveal * 1.25 - Math.abs(row.y) / radius) * 3));
    if (rowReveal <= 0) continue;
    const cosLat = Math.cos(row.lat);

    for (const w of row.words) {
      const a = w.lon + rotation;
      const cosA = Math.cos(a);
      if (cosA <= 0.04) continue; // back side of the sphere
      const depth = cosLat * cosA;
      const x = row.ringRadius * Math.sin(a);
      const sx = cosA * (0.72 + 0.28 * depth) * scale;
      const sy = (0.68 + 0.32 * depth) * scale;

      ctx.globalAlpha = (0.18 + 0.82 * Math.pow(depth, 0.85)) * rowReveal;
      ctx.fillStyle = w.color;
      ctx.setTransform(dpr * sx, 0, 0, dpr * sy, dpr * (cx + x * scale), dpr * (cy + row.y * scale));
      ctx.fillText(w.text, 0, 0);
    }
  }
  ctx.restore();

  // Soft spherical shading towards the rim (no stroke / border).
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalAlpha = 1;
  const shade = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.15, cx, cy, R * 1.02);
  shade.addColorStop(0, 'rgba(10,10,10,0)');
  shade.addColorStop(0.7, 'rgba(10,10,10,0.08)');
  shade.addColorStop(1, 'rgba(10,10,10,0.6)');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(cx, cy, R + 1, 0, Math.PI * 2);
  ctx.fill();
}

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
