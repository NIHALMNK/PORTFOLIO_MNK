/**
 * Centerpiece character.
 *
 * Using your own 3D model:
 *   1. Export a .glb (Blender: File → Export → glTF 2.0, format "glTF Binary").
 *   2. Put it in /public/models/, e.g. /public/models/character.glb
 *   3. Set `modelUrl` below to '/models/character.glb'.
 *   4. Set `headNodeName` to the name of the head bone/mesh in your model
 *      (it's rotated to follow the cursor) and adjust scale/position.
 *   5. Optional: name the eye mesh(es) and set `eyeMeshNames`; they get the
 *      animated pixel-LED texture (with blinks) applied automatically.
 * With `modelUrl: null`, the built-in procedural robot is used.
 */
export const CHARACTER_CONFIG = {
  modelUrl: null as string | null,
  headNodeName: 'Head',
  eyeMeshNames: ['EyeL', 'EyeR'] as string[],
  modelScale: 1,
  modelPosition: [0, -1.2, 0] as [number, number, number],

  /** Max head rotation toward the cursor (radians). */
  maxYaw: 0.62,
  maxPitch: 0.34,
  /** Fraction of the head rotation the upper body follows (parallax). */
  bodyFollow: 0.22,
  /** Smoothing (higher = snappier). */
  headDamping: 4.5,
  bodyDamping: 2.2,
  /** Random blink interval range (ms). Clicking also triggers a blink. */
  blinkEvery: [4000, 6000] as [number, number],
  blinkDuration: 520,
};
