import * as THREE from 'three';

/**
 * Turns the flat character artwork into 2.5D geometry.
 *
 * Coordinates: one source-image pixel = `scale` world units; the helmet
 * centre is the origin (that's the head's pivot). The head layer is a dense
 * grid pushed forward into an ellipsoid shaped like the helmet, so it turns
 * with real perspective. Each vertex is also pulled toward the camera axis by
 * the amount its depth would magnify it, so facing forward the head projects
 * exactly onto the original artwork (no fisheye bulge).
 */

export type PortraitSpace = {
  scale: number;
  /** Helmet centre and semi-axes in source pixels. */
  helmet: { cx: number; cy: number; rx: number; ry: number };
  /** Helmet depth as a fraction of its half-width. */
  depth: number;
  /** Camera distance and height, for the perspective compensation. */
  cameraZ: number;
  cameraY: number;
};

/** Source pixel → world (x, y) relative to the helmet centre. */
export function toWorld(space: PortraitSpace, px: number, py: number) {
  return [(px - space.helmet.cx) * space.scale, (space.helmet.cy - py) * space.scale] as const;
}

/** Depth of the helmet surface at world (x, y). */
export function helmetDepth(space: PortraitSpace, x: number, y: number) {
  const a = space.helmet.rx * space.scale;
  const b = space.helmet.ry * space.scale;
  const r = 1 - (x / a) ** 2 - (y / b) ** 2;
  return r > 0 ? Math.sqrt(r) * a * space.depth : 0;
}

/**
 * A grid covering the source-pixel rectangle (x, y, w, h), lying on the helmet
 * surface (+`lift`), with UVs 0..1 across the rectangle.
 */
export function surfaceGrid(
  space: PortraitSpace,
  rect: { x: number; y: number; width: number; height: number },
  segments: [number, number],
  lift = 0,
) {
  const g = new THREE.PlaneGeometry(1, 1, segments[0], segments[1]);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const [x, y] = toWorld(space, rect.x + uv.getX(i) * rect.width, rect.y + (1 - uv.getY(i)) * rect.height);
    const z = helmetDepth(space, x, y) + lift;
    const k = 1 - z / space.cameraZ; // undo perspective magnification
    pos.setXYZ(i, x * k, space.cameraY + (y - space.cameraY) * k, z);
  }
  g.computeVertexNormals();
  return g;
}

/** Remap a geometry's U coordinates into one cell of a horizontal atlas. */
export function toAtlasCell(g: THREE.BufferGeometry, cell: number, cells: number) {
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, (cell + uv.getX(i)) / cells);
  return g;
}

/** Vertical alpha ramp (opaque top → transparent bottom) for an alphaMap. */
export function bottomFadeTexture(fadeStart = 0.82) {
  const c = document.createElement('canvas');
  c.width = 1;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#fff');
  grad.addColorStop(fadeStart, '#fff');
  grad.addColorStop(1, '#000');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1, 256);
  return new THREE.CanvasTexture(c);
}
