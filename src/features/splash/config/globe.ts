/** Typographic globe look & motion. */
export const GLOBE = {
  /** Fraction of min(width, height) of the available area the globe uses. */
  sizeRatio: 0.84,
  /** Max diameter in CSS px. */
  maxDiameter: 620,
  /** Radians / second (positive = text scrolls left → right). */
  rotationSpeed: 0.32,
  /** Expand-in duration after Enter (ms). */
  revealDuration: 1400,
  /** Font size bounds (CSS px). Size scales with the globe radius in between. */
  minFontSize: 8.5,
  maxFontSize: 15,
  fontWeight: 600,
  /** Fallback stack; the app's --font-mono (next/font) is used when available. */
  fontFamily:
    '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
} as const;
