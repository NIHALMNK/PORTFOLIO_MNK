'use client';

import { useLayoutEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { CHARACTER_CONFIG as CFG } from '../../config';
import { bindEyeMeshes } from './LedEyeRig';
import { useCharacterRig } from './useCharacterRig';

/**
 * Loads a custom .glb (see config/character.ts) and wires it into the same rig:
 * the node named `headNodeName` follows the cursor, the whole model gets the
 * body parallax, and meshes listed in `eyeMeshNames` get the LED eye material.
 */
export function GltfRobot({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => scene.clone(true), [scene]);
  const { bodyRef, setHead, eyeMaterial } = useCharacterRig();

  useLayoutEffect(() => {
    const head = model.getObjectByName(CFG.headNodeName) ?? null;
    if (!head) console.warn(`[GltfRobot] No node named "${CFG.headNodeName}" in ${url}; head tracking disabled.`);
    setHead(head);
    bindEyeMeshes(model, CFG.eyeMeshNames, eyeMaterial);
  }, [model, setHead, eyeMaterial, url]);

  return (
    <group ref={bodyRef} position={CFG.modelPosition} scale={CFG.modelScale}>
      <primitive object={model} />
    </group>
  );
}
