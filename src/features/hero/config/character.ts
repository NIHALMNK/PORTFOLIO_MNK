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
 * With `modelUrl: null`, `variant` picks what is shown instead:
 *   'portrait'   → your character artwork in 2.5D (default). The layers in
 *                  /public/character/ are cut from art/character-bust.webp by
 *                  `python3 scripts/build_portrait.py`; the head is given real
 *                  depth so it turns toward the cursor, and the original LED
 *                  eyes blink.
 *   'procedural' → the built-in code-modelled robot.
 */
export const CHARACTER_CONFIG = {
  modelUrl: null as string | null,
  variant: 'portrait' as 'portrait' | 'procedural',
  portrait: {
    /** Height of the helmet on screen, in world units (the view is ~6 units tall). */
    helmetHeight: 2.45,
    /** Helmet depth as a fraction of its half-width (more = stronger 3D turn). */
    depth: 0.95,
    /** Smaller turn limits than the 3D models: the art is drawn from the front. */
    maxYaw: 0.4,
    maxPitch: 0.22,
    bodyFollow: 0.12,
    /** Where (0 top … 1 bottom) the jacket starts fading into the page. */
    fadeStart: 0.8,
  },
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

/** Camera of the character stage (shared with the portrait's perspective maths). */
export const STAGE_CAMERA = { fov: 28, y: -0.18, z: 12 };

