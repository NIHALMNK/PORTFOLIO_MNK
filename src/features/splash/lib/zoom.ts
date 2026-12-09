import type { CSSProperties } from 'react';
import { SCENE_VIEWBOX, SCREEN_RECT } from '../config';

type Size = { width: number; height: number };

/**
 * Camera-zoom maths: the transform that makes the monitor glass cover the
 * whole viewport. Pure, so it's easy to unit-test. Uses layout sizes (not
 * getBoundingClientRect), so it's stable while a transform is already applied.
 *
 * @param viewport window size
 * @param scene    untransformed size of the (flex-centred) desktop scene
 */
export function computeCameraZoom(viewport: Size, scene: Size, overshoot = 1.04): CSSProperties {
  const left = (viewport.width - scene.width) / 2;
  const top = (viewport.height - scene.height) / 2;

  const kx = scene.width / SCENE_VIEWBOX.width;
  const ky = scene.height / SCENE_VIEWBOX.height;
  const screenW = SCREEN_RECT.width * kx;
  const screenH = SCREEN_RECT.height * ky;
  const originX = (SCREEN_RECT.x + SCREEN_RECT.width / 2) * kx;
  const originY = (SCREEN_RECT.y + SCREEN_RECT.height / 2) * ky;

  // "cover": the glass fills 100% of the window; a slight overshoot hides the bezel.
  const scale = Math.max(viewport.width / screenW, viewport.height / screenH) * overshoot;
  const tx = viewport.width / 2 - (left + originX);
  const ty = viewport.height / 2 - (top + originY);

  return {
    transformOrigin: `${originX}px ${originY}px`,
    transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
  };
}
