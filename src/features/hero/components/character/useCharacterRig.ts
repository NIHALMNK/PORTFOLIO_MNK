'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { usePointer } from '@/hooks/usePointer';
import { damp } from '@/lib/math';
import { CHARACTER_CONFIG as CFG } from '../../config';
import type { EyePainter } from '../../lib/ledEyes';
import { LedEyeRig } from './LedEyeRig';

/**
 * Shared "brain" for any character (procedural or .glb):
 *  - head yaw/pitch follow the cursor (damped), body follows a fraction of it
 *  - idle sway when the cursor is away or still
 *  - pixel-LED eyes with random + click-triggered ^ ^ blinks
 *
 * Attach the returned refs to the head / body / eyes objects. Rotations are
 * applied relative to each object's rest pose, so rigged .glb bones work too.
 */
export type CharacterRigOptions = {
  /** Custom eye renderer (default: procedural pixel-LED eyes). Read once. */
  createEyePainter?: () => EyePainter;
  /** Override the head rotation limits / body parallax from CHARACTER_CONFIG. */
  maxYaw?: number;
  maxPitch?: number;
  bodyFollow?: number;
};

export function useCharacterRig(options: CharacterRigOptions = {}) {
  const { maxYaw = CFG.maxYaw, maxPitch = CFG.maxPitch, bodyFollow = CFG.bodyFollow } = options;
  const headRef = useRef<THREE.Object3D | null>(null);
  const bodyRef = useRef<THREE.Object3D | null>(null);
  const eyesRef = useRef<THREE.Object3D | null>(null);
  const pointer = usePointer();
  const [eyeRig] = useState(
    () => new LedEyeRig(CFG.blinkEvery, CFG.blinkDuration, options.createEyePainter?.()),
  );
  useEffect(() => () => eyeRig.dispose(), [eyeRig]);

  const motion = useRef({ yaw: 0, pitch: 0, bodyYaw: 0, clicks: 0 });
  const rest = useRef(new WeakMap<THREE.Object3D, THREE.Euler>());

  /** For models whose head node is found after load (see GltfRobot). */
  const setHead = useCallback((node: THREE.Object3D | null) => {
    headRef.current = node;
  }, []);

  useFrame((state, dt) => {
    const m = motion.current;
    const t = state.clock.elapsedTime;
    const d = Math.min(dt, 0.05);
    const restOf = (o: THREE.Object3D) => {
      if (!rest.current.has(o)) rest.current.set(o, o.rotation.clone());
      return rest.current.get(o)!;
    };

    // Look target: the cursor, or a lazy idle sway when it's away / still.
    const idle = !pointer.inside || performance.now() - pointer.lastMoveAt > 4000;
    const targetYaw = idle ? Math.sin(t * 0.35) * 0.18 : pointer.x * maxYaw;
    const targetPitch = idle ? Math.sin(t * 0.5) * 0.05 : -pointer.y * maxPitch;
    m.yaw = damp(m.yaw, targetYaw, CFG.headDamping, d);
    m.pitch = damp(m.pitch, targetPitch, CFG.headDamping, d);
    m.bodyYaw = damp(m.bodyYaw, m.yaw * bodyFollow, CFG.bodyDamping, d);

    const head = headRef.current;
    if (head) {
      const r = restOf(head);
      head.rotation.set(r.x + m.pitch, r.y + m.yaw - m.bodyYaw, r.z - m.yaw * 0.06);
    }
    const body = bodyRef.current;
    if (body) {
      const r = restOf(body);
      body.rotation.set(r.x + m.pitch * 0.12, r.y + m.bodyYaw, r.z);
      body.position.setY(Math.sin(t * 1.1) * 0.015); // breathing
    }
    // Eyes drift slightly inside the visor toward the target ("focus").
    eyesRef.current?.position.set(m.yaw * 0.05, -m.pitch * 0.06, 0);

    if (pointer.clicks !== m.clicks) {
      m.clicks = pointer.clicks;
      eyeRig.blink(t);
    }
    eyeRig.update(t);
  });

  return {
    headRef,
    bodyRef,
    eyesRef,
    setHead,
    eyeMaterial: eyeRig.eyeMaterial,
    glowMaterial: eyeRig.glowMaterial,
  };
}
