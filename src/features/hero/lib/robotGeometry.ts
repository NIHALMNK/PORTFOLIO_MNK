import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Geometry builders for the procedural robot (pure three.js, no React).
 *
 * The helmet is an egg: an ellipsoid whose horizontal section narrows toward
 * the chin. Everything on the face (visor, rim, eyes, chin port) is placed with
 * `helmetFront(x, y)`, which returns the depth of that egg seen from the front,
 * so parts sit exactly on the curved surface.
 */

export const HELMET = { w: 0.9, h: 1.2, d: 1 };

/** Horizontal scale at normalised height sy ∈ [-1, 1]: tapers toward the chin. */
const taper = (sy: number) => 1 - 0.24 * Math.max(0, -sy) ** 1.6;

/** Front (+z) depth of the egg at (x, y), optionally inflated by `s`. */
export function helmetFront(x: number, y: number, s = 1) {
  const sy = y / (HELMET.h * s);
  const k = taper(sy);
  const sx = x / (HELMET.w * s * k);
  return Math.sqrt(Math.max(0, 1 - sy * sy - sx * sx)) * HELMET.d * s * k;
}

/** Outward surface normal of the egg's front at (x, y). */
export function helmetNormal(x: number, y: number, s = 1) {
  const e = 1e-3;
  const zx = (helmetFront(x + e, y, s) - helmetFront(x - e, y, s)) / (2 * e);
  const zy = (helmetFront(x, y + e, s) - helmetFront(x, y - e, s)) / (2 * e);
  return new THREE.Vector3(-zx, -zy, 1).normalize();
}

/** Position + rotation that lays a flat decal on the helmet front at (x, y). */
export function onHelmet(x: number, y: number, s = 1, lift = 0) {
  const n = helmetNormal(x, y, s);
  const p = new THREE.Vector3(x, y, helmetFront(x, y, s)).addScaledVector(n, lift);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  const r = new THREE.Euler().setFromQuaternion(q);
  return { position: [p.x, p.y, p.z] as const, rotation: [r.x, r.y, r.z] as const };
}

export function helmetGeometry() {
  const g = new THREE.SphereGeometry(1, 80, 60);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const k = taper(pos.getY(i));
    pos.setXYZ(i, pos.getX(i) * HELMET.w * k, pos.getY(i) * HELMET.h, pos.getZ(i) * HELMET.d * k);
  }
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  const merged = mergeVertices(g); // weld the UV seam so normals are smooth
  merged.computeVertexNormals();
  g.dispose();
  return merged;
}

/** Visor outline in the front view: an egg, widest just above centre. */
export const VISOR = { halfW: 0.7, top: 0.82, bottom: -1.0, inflate: 1.012 };

function visorOutline(theta: number) {
  const s = Math.sin(theta);
  const c = Math.cos(theta);
  const x = VISOR.halfW * c * (1 - 0.24 * Math.max(0, -s) ** 2);
  const y = s > 0 ? VISOR.top * s : -VISOR.bottom * s;
  return [x, y] as const;
}

/** The glossy black faceplate: a patch of a slightly inflated egg. */
export function visorGeometry(rings = 24, segments = 96) {
  const positions: number[] = [];
  const normals: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const r = i / rings;
    for (let j = 0; j <= segments; j++) {
      const [ox, oy] = visorOutline((j / segments) * Math.PI * 2);
      const x = ox * r;
      const y = oy * r;
      positions.push(x, y, helmetFront(x, y, VISOR.inflate));
      const n = helmetNormal(x, y, VISOR.inflate);
      normals.push(n.x, n.y, n.z);
    }
  }
  const row = segments + 1;
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < segments; j++) {
      const a = i * row + j;
      const b = a + row;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  g.setIndex(index);
  return g;
}

/** Raised shell bezel running around the visor edge. */
export function visorRimGeometry(radius = 0.04) {
  const pts = Array.from({ length: 96 }, (_, j) => {
    const [x, y] = visorOutline((j / 96) * Math.PI * 2);
    return new THREE.Vector3(x, y, helmetFront(x, y, 1.004));
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 192, radius, 10, true);
}

/**
 * Tall funnel collar, split at the front into lapels that open wider toward
 * the top. Normals face outward; render it twice (FrontSide outer fabric,
 * BackSide lining) for a two-tone cloth look.
 */
export const COLLAR = { baseY: -2.1, baseR: 0.6, topR: 1.03, backTop: -0.5, frontTop: -0.92 };

function collarPoint(t: number, u: number) {
  // u ∈ [0, 1] around the collar from the left lapel, behind, to the right lapel.
  const gap = 0.16 + 0.6 * t ** 1.5;
  const a = gap + u * (Math.PI * 2 - gap * 2); // 0 = front (+z)
  const front = Math.max(0, Math.cos(a)) ** 2;
  const top = COLLAR.backTop + (COLLAR.frontTop - COLLAR.backTop) * front;
  const y = COLLAR.baseY + (top - COLLAR.baseY) * t;
  const r = COLLAR.baseR + (COLLAR.topR - COLLAR.baseR) * t ** 1.25 + 0.05 * Math.sin(t * Math.PI);
  return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
}

export function collarGeometry(rows = 22, cols = 120) {
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= cols; j++) {
      const p = collarPoint(i / rows, j / cols);
      positions.push(p.x, p.y, p.z);
    }
  }
  const row = cols + 1;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * row + j;
      const b = a + row;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** Rolled edge along both lapels and the top of the collar (gives it thickness). */
export function collarEdgeGeometry(radius = 0.035) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) pts.push(collarPoint(i / 12, 0)); // left lapel, up
  for (let j = 1; j < 60; j++) pts.push(collarPoint(1, j / 60)); // across the top
  for (let i = 12; i >= 0; i--) pts.push(collarPoint(i / 12, 1)); // right lapel, down
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, radius, 8, false);
}

/** Torso ellipsoid and a helper to put things on its front surface. */
export const TORSO = { y: -3, rx: 2.1, ry: 1.45, rz: 1.1 };

export function torsoFront(x: number, y: number, lift = 0) {
  const u = x / TORSO.rx;
  const v = (y - TORSO.y) / TORSO.ry;
  return Math.sqrt(Math.max(0, 1 - u * u - v * v)) * TORSO.rz + lift;
}

/** A tube that hugs the torso front along a list of (x, y) points. */
export function torsoTube(points: [number, number][], radius: number, lift = 0.01) {
  const pts = points.map(([x, y]) => new THREE.Vector3(x, y, torsoFront(x, y, lift)));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, radius, 8, false);
}
