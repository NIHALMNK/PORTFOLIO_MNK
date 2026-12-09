/**
 * Shared hero geometry so the rings, the character and the titles agree on
 * where the "focal point" (the head) is, at every viewport size.
 */
export function heroFocus(width: number, height: number) {
  const portrait = height > width;
  return {
    cx: width / 2,
    cy: height * (portrait ? 0.46 : 0.47),
    /** Outer radius of the ring system. */
    R: portrait ? Math.min(width * 0.62, height * 0.42) : Math.min(width * 0.36, height * 0.56),
  };
}
