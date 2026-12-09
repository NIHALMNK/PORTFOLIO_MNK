'use client';

import { useEffect, useRef } from 'react';
import { GLOBE, GLOBE_PALETTE } from './config';

/**
 * Stage 4: a rotating, circular "typographic globe".
 *
 * How it works
 * ------------
 * The sphere is sliced into horizontal rows (latitudes). Each row is a ring of
 * radius R·cos(lat); words are laid end-to-end around that ring by arc length.
 * Every frame we rotate all rings by the same angle and project each word:
 *
 *   x = ringRadius · sin(lon + rotation)     (horizontal position)
 *   z = cos(lat) · cos(lon + rotation)       (depth: 1 = facing you, 0 = edge)
 *
 * Words on the back half (z ≤ 0) are skipped. Front words are squashed
 * horizontally by cos(lon + rotation) (foreshortening) and get dimmer/smaller
 * as z falls, which sells the 3D illusion. Colours come from a tiny
 * "continent map" so blues/greens/oranges cluster like oceans/land/deserts.
 *
 * Everything is drawn on one <canvas> in a single requestAnimationFrame loop.
 */

type Props = {
  words: string[];
  /** Start the expand-in animation + rotation (the rAF loop only runs while true). */
  active: boolean;
  revealDuration?: number;
  rotationSpeed?: number;
  /** Disable motion (prefers-reduced-motion). */
  reducedMotion?: boolean;
  className?: string;
};

type PlacedWord = {
  text: string;
  lon: number; // longitude of the word centre on its ring (radians)
  width: number; // measured width in CSS px at base font size
  color: string;
};

type Row = {
  y: number; // vertical offset from centre (CSS px)
  lat: number; // latitude (radians)
  ringRadius: number;
  words: PlacedWord[];
};

/* ------------------------- "continent" colour map ------------------------- */

// [latitude°, longitude°, spread°] blobs that roughly suggest continents.
const LAND_BLOBS: [number, number, number][] = [
  [48, -100, 22], // North America
  [20, -95, 12],
  [-15, -60, 18], // South America
  [-35, -65, 10],
  [50, 15, 16], // Europe
  [12, 18, 20], // Africa
  [-15, 25, 15],
  [55, 90, 26], // Asia
  [25, 80, 14],
  [32, 110, 16],
  [-25, 134, 13], // Australia
];

const DEG = Math.PI / 180;

function landAmount(lat: number, lon: number): number {
  let v = 0;
  for (const [bLat, bLon, spread] of LAND_BLOBS) {
    // great-circle-ish angular distance
    const d = Math.acos(
      Math.min(
        1,
        Math.sin(lat) * Math.sin(bLat * DEG) +
          Math.cos(lat) * Math.cos(bLat * DEG) * Math.cos(lon - bLon * DEG),
      ),
    );
    const s = spread * DEG;
    v += Math.exp(-(d * d) / (2 * s * s));
  }
  return v;
}

/** Deterministic pseudo-random [0,1) so colours don't flicker between layouts. */
function hash(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function colorFor(lat: number, lon: number, seedA: number, seedB: number): string {
  const land = landAmount(lat, lon);
  const pick = (arr: string[]) => arr[hash(seedA, seedB) < 0.5 ? 0 : 1];
  if (land > 0.45) {
    const absLat = Math.abs(lat / DEG);
    // Sub-tropical land bands → deserts (orange), with a little randomness.
    const desert = absLat > 12 && absLat < 38 && hash(seedB, seedA) < 0.65;
    return pick(desert ? GLOBE_PALETTE.desert : GLOBE_PALETTE.land);
  }
  return pick(GLOBE_PALETTE.ocean);
}

/* --------------------------------- layout --------------------------------- */

function buildLayout(
  ctx: CanvasRenderingContext2D,
  words: string[],
  radius: number,
  fontSize: number,
): Row[] {
  const lineHeight = fontSize * 1.32;
  const gap = fontSize * 0.9;
  const widths = new Map<string, number>();
  for (const w of words) widths.set(w, ctx.measureText(w).width);

  const rows: Row[] = [];
  const rowCount = Math.floor((radius * 2) / lineHeight);
  const startY = -((rowCount - 1) * lineHeight) / 2;
  let wordIndex = 0;

  for (let r = 0; r < rowCount; r++) {
    const y = startY + r * lineHeight;
    if (Math.abs(y) >= radius * 0.985) continue;
    const lat = -Math.asin(y / radius); // top rows = northern hemisphere
    const ringRadius = radius * Math.cos(lat);
    const circumference = 2 * Math.PI * ringRadius;
    // 1) pick as many words as fit around this ring (with a minimum gap)…
    wordIndex = (wordIndex + 3 + r * 5) % words.length; // stagger rows
    const chosen: { text: string; width: number }[] = [];
    let used = 0;
    while (chosen.length < 400) {
      const text = words[wordIndex % words.length];
      const width = widths.get(text)!;
      if (used + width + gap > circumference) break;
      chosen.push({ text, width });
      used += width + gap;
      wordIndex++;
    }
    // 2) …then justify: spread the leftover space evenly so the ring closes
    //    seamlessly, and give each row a random phase so no seams line up.
    const spacing = chosen.length ? (circumference - (used - gap * chosen.length)) / chosen.length : 0;
    const phase = hash(r, 7) * Math.PI * 2;
    const placed: PlacedWord[] = [];
    let s = 0;
    for (const { text, width } of chosen) {
      const lon = phase + (s + width / 2) / ringRadius;
      placed.push({ text, lon, width, color: colorFor(lat, lon, r, placed.length) });
      s += width + spacing;
    }
    if (placed.length) rows.push({ y, lat, ringRadius, words: placed });
  }
  return rows;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/* -------------------------------- component -------------------------------- */

export default function WordGlobe({
  words,
  active,
  revealDuration = GLOBE.revealDuration,
  rotationSpeed = GLOBE.rotationSpeed,
  reducedMotion = false,
  className = '',
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!active || !wrap || !canvas || words.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let radius = 0;
    let fontSize = 12;
    let rows: Row[] = [];
    let font = '';

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      cssW = Math.max(1, rect.width);
      cssH = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      const diameter = Math.min(Math.min(cssW, cssH) * GLOBE.sizeRatio, GLOBE.maxDiameter);
      radius = diameter / 2;
      // ~22 rows on desktop, fewer (but still legible) on phones.
      fontSize = Math.max(8.5, Math.min(15, radius / 12.5));
      font = `${GLOBE.fontWeight} ${fontSize}px ${GLOBE.fontFamily}`;
      ctx.font = font;
      rows = buildLayout(ctx, words, radius, fontSize);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let raf = 0;
    let last = performance.now();
    let rotation = 0;
    let revealStart: number | null = null;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (revealStart === null) revealStart = now;
      const t = reducedMotion ? 1 : Math.min(1, (now - revealStart) / revealDuration);
      const reveal = easeOutCubic(t);
      if (!reducedMotion) rotation += rotationSpeed * dt;

      const cx = cssW / 2;
      const cy = cssH / 2;
      const scale = 0.12 + 0.88 * reveal; // whole globe expands from the centre
      const R = radius * scale;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Circular mask
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.beginPath();
      ctx.arc(cx, cy, R + 1, 0, Math.PI * 2);
      ctx.clip();

      ctx.font = font;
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
          const depth = cosLat * cosA; // 0 (rim) … 1 (dead centre)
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

      // Spherical shading: darken towards the rim + faint atmosphere ring.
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

      ctx.globalAlpha = 0.35 * reveal;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, R + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [active, words, revealDuration, rotationSpeed, reducedMotion]);

  return (
    <div ref={wrapRef} className={`relative h-full w-full ${className}`}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        role="img"
        aria-label={`Rotating globe of words: ${words.join(', ')}`}
      />
    </div>
  );
}
