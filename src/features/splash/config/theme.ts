/**
 * Splash COLORS. Tailwind tokens with the same values live in
 * src/app/globals.css (@theme) for use in class names.
 */
export const COLORS = {
  background: '#050a07', // page background behind the desktop rig
  outline: '#4ade80', // crisp line-art strokes
  outlineSoft: '#86efac', // highlights, text glow, loading label
  fill: '#0a1a10', // dark green-tinted body fills
  screenOff: '#020604', // monitor glass before power-on
  screenOn: '#03140a', // monitor glass after power-on
  terminalBg: '#0a0a0a', // full-screen terminal background
  terminalBar: '#141414', // terminal title bar
  prompt: '#4ade80', // prompt + cursor
  typed: '#e5ffe9', // typed command text
} as const;

/** "Earth-like" globe palette: ocean → blues, land → greens, deserts → oranges. */
export const GLOBE_PALETTE = {
  ocean: ['#38bdf8', '#3b82f6'],
  land: ['#4ade80', '#22c55e'],
  desert: ['#fb923c', '#f97316'],
} as const;

export type GlobePalette = typeof GLOBE_PALETTE;
