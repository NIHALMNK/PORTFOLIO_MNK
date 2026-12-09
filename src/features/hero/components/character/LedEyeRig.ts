import * as THREE from 'three';
import { HERO_COLORS } from '../../config';
import { LedEyePainter, blinkShape, createGlowCanvas, type EyePainter } from '../../lib/ledEyes';

/**
 * Owns the eye materials and the blink state. Kept as a class so per-frame
 * mutation of three.js objects stays out of React render code.
 */
export class LedEyeRig {
  readonly eyeMaterial: THREE.MeshBasicMaterial;
  readonly glowMaterial: THREE.MeshBasicMaterial;
  private texture: THREE.CanvasTexture;
  private glowTexture: THREE.CanvasTexture;
  private blinkStart = -1;
  private nextBlink = 2.5;

  constructor(
    private blinkEvery: [number, number],
    private blinkDuration: number,
    private painter: EyePainter = new LedEyePainter(HERO_COLORS.led, HERO_COLORS.ledHot),
  ) {
    this.painter.paint({ mode: 'open', squash: 1 });
    this.texture = new THREE.CanvasTexture(this.painter.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    if (painter.pixelated) this.texture.magFilter = THREE.NearestFilter;
    this.eyeMaterial = new THREE.MeshBasicMaterial({
      map: this.texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    this.glowTexture = new THREE.CanvasTexture(createGlowCanvas(HERO_COLORS.ledRgb));
    this.glowTexture.colorSpace = THREE.SRGBColorSpace;
    this.glowMaterial = new THREE.MeshBasicMaterial({
      map: this.glowTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      opacity: 0.55,
    });
  }

  /** Start a blink now (ignored if one is already running). */
  blink(time: number) {
    if (this.blinkStart < 0) this.blinkStart = time;
  }

  /** Advance blink + flicker. `time` in seconds. */
  update(time: number) {
    if (this.blinkStart < 0 && time > this.nextBlink) this.blinkStart = time;
    let progress = 0;
    if (this.blinkStart >= 0) {
      progress = (time - this.blinkStart) / (this.blinkDuration / 1000);
      if (progress >= 1) {
        const [a, b] = this.blinkEvery;
        this.blinkStart = -1;
        this.nextBlink = time + (a + Math.random() * (b - a)) / 1000;
        progress = 0;
      }
    }
    if (this.painter.paint(blinkShape(progress))) this.texture.needsUpdate = true;
    this.eyeMaterial.opacity = 0.92 + Math.sin(time * 23) * 0.03 + (Math.random() < 0.01 ? -0.3 : 0);
  }

  dispose() {
    this.texture.dispose();
    this.glowTexture.dispose();
    this.eyeMaterial.dispose();
    this.glowMaterial.dispose();
  }
}

/** Swap the LED material onto named meshes of a loaded model. */
export function bindEyeMeshes(root: THREE.Object3D, names: string[], material: THREE.Material) {
  for (const name of names) {
    const eye = root.getObjectByName(name);
    if (eye instanceof THREE.Mesh) eye.material = material;
  }
}
