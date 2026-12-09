import type { GlobePalette } from '../../config';

const DEG = Math.PI / 180;

/** [latitude°, longitude°, spread°] blobs that roughly suggest continents. */
const LAND_BLOBS: readonly [number, number, number][] = [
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

/** 0 = open ocean, ≥ ~0.45 = land. */
export function landAmount(lat: number, lon: number): number {
  let v = 0;
  for (const [bLat, bLon, spread] of LAND_BLOBS) {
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

/** Deterministic pseudo-random [0, 1), so colours are stable across layouts. */
export function hash(a: number, b: number): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Pick an Earth-like colour for a word at (lat, lon) in radians. */
export function colorAt(
  palette: GlobePalette,
  lat: number,
  lon: number,
  seedA: number,
  seedB: number,
): string {
  const pick = (shades: readonly string[]) => shades[hash(seedA, seedB) < 0.5 ? 0 : 1];
  if (landAmount(lat, lon) > 0.45) {
    const absLat = Math.abs(lat / DEG);
    // Sub-tropical land bands → deserts (orange), with some randomness.
    const desert = absLat > 12 && absLat < 38 && hash(seedB, seedA) < 0.65;
    return pick(desert ? palette.desert : palette.land);
  }
  return pick(palette.ocean);
}
