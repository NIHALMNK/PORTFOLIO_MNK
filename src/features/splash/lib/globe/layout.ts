import type { GlobePalette } from '../../config';
import { colorAt, hash } from './colors';

/**
 * The sphere is sliced into horizontal rows (latitudes). Each row is a ring of
 * radius R·cos(lat). Words are laid end-to-end around the ring by arc length,
 * justified so the ring closes without a seam.
 */

export type GlobeWord = {
  text: string;
  /** Longitude of the word centre on its ring (radians). */
  lon: number;
  color: string;
};

export type GlobeRow = {
  /** Vertical offset from the globe centre (CSS px). */
  y: number;
  /** Latitude (radians). */
  lat: number;
  ringRadius: number;
  words: GlobeWord[];
};

type LayoutOptions = {
  words: readonly string[];
  radius: number;
  fontSize: number;
  palette: GlobePalette;
  /** Measures a string at the current canvas font. */
  measure: (text: string) => number;
};

export function buildGlobeLayout({ words, radius, fontSize, palette, measure }: LayoutOptions): GlobeRow[] {
  if (!words.length || radius <= 0) return [];

  const lineHeight = fontSize * 1.32;
  const minGap = fontSize * 0.9;
  const widths = new Map(words.map((w) => [w, measure(w)]));

  const rows: GlobeRow[] = [];
  const rowCount = Math.floor((radius * 2) / lineHeight);
  const startY = -((rowCount - 1) * lineHeight) / 2;
  let wordIndex = 0;

  for (let r = 0; r < rowCount; r++) {
    const y = startY + r * lineHeight;
    if (Math.abs(y) >= radius * 0.985) continue;
    const lat = -Math.asin(y / radius); // top rows = northern hemisphere
    const ringRadius = radius * Math.cos(lat);
    const circumference = 2 * Math.PI * ringRadius;

    // 1) Pick as many words as fit around this ring (with a minimum gap).
    wordIndex = (wordIndex + 3 + r * 5) % words.length; // stagger rows
    const chosen: { text: string; width: number }[] = [];
    let textWidth = 0;
    while (chosen.length < 400) {
      const text = words[wordIndex % words.length];
      const width = widths.get(text) ?? 0;
      if (textWidth + width + minGap * (chosen.length + 1) > circumference) break;
      chosen.push({ text, width });
      textWidth += width;
      wordIndex++;
    }
    if (!chosen.length) continue;

    // 2) Justify the leftover space and give each row a random phase, so the
    //    ring closes seamlessly and no seams line up between rows.
    const spacing = (circumference - textWidth) / chosen.length;
    const phase = hash(r, 7) * Math.PI * 2;
    let s = 0;
    const placed = chosen.map(({ text, width }, i) => {
      const lon = phase + (s + width / 2) / ringRadius;
      s += width + spacing;
      return { text, lon, color: colorAt(palette, lat, lon, r, i) };
    });

    rows.push({ y, lat, ringRadius, words: placed });
  }
  return rows;
}
