/**
 * Global pointer store, shared by every animation loop (rings canvas, title
 * distortion, 3D character). One passive listener updates plain mutable
 * fields, so reading it inside requestAnimationFrame costs nothing and never
 * triggers React renders.
 *
 *   x, y        normalized: -1 (left/bottom) … 1 (right/top)
 *   clientX/Y   pixels in the viewport
 *   inside      pointer is over the window
 *   lastMoveAt  performance.now() of the last move (idle detection)
 */
export type PointerState = {
  x: number;
  y: number;
  clientX: number;
  clientY: number;
  inside: boolean;
  lastMoveAt: number;
  /** Increments on every pointerdown (lets loops react to clicks). */
  clicks: number;
};

export const pointer: PointerState = {
  x: 0,
  y: 0,
  clientX: -9999,
  clientY: -9999,
  inside: false,
  lastMoveAt: 0,
  clicks: 0,
};

let subscribers = 0;
let detach: (() => void) | null = null;

function attach() {
  const move = (e: PointerEvent) => {
    pointer.clientX = e.clientX;
    pointer.clientY = e.clientY;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    pointer.inside = true;
    pointer.lastMoveAt = performance.now();
  };
  const down = (e: PointerEvent) => {
    move(e);
    pointer.clicks++;
  };
  const leave = () => {
    pointer.inside = false;
  };
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', down, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
  return () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerdown', down);
    document.documentElement.removeEventListener('pointerleave', leave);
    window.removeEventListener('blur', leave);
  };
}

/** Ref-counted: call in an effect and return the cleanup. */
export function subscribePointer(): () => void {
  if (typeof window === 'undefined') return () => {};
  if (subscribers++ === 0) detach = attach();
  return () => {
    if (--subscribers === 0) {
      detach?.();
      detach = null;
    }
  };
}
