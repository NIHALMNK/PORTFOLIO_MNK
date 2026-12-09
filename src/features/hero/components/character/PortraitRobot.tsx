'use client';

import { useEffect, useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { CHARACTER_CONFIG, PORTRAIT, STAGE_CAMERA } from '../../config';
import {
  bottomFadeTexture,
  surfaceGrid,
  toAtlasCell,
  toWorld,
  type PortraitSpace,
} from '../../lib/portraitGeometry';
import { PortraitEyePainter } from '../../lib/portraitEyes';
import { useCharacterRig } from './useCharacterRig';

/**
 * The character from the original artwork, made interactive:
 *  - body layer (jacket, collar, neck): a flat plane with slight parallax
 *  - head layer (helmet + headphones): wrapped onto a helmet-shaped surface
 *    and rotated toward the cursor
 *  - eyes: the artwork's own LED pixels on the visor, blinking ^ ^
 * Facing forward it reproduces the artwork pixel for pixel.
 */

const P = CHARACTER_CONFIG.portrait;
const SPACE: PortraitSpace = {
  scale: P.helmetHeight / (PORTRAIT.helmet.ry * 2),
  helmet: PORTRAIT.helmet,
  depth: P.depth,
  cameraZ: STAGE_CAMERA.z,
  cameraY: STAGE_CAMERA.y,
};
const EYE_LIFT = 0.03;

function prepare(t: THREE.Texture) {
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
}

export function PortraitRobot() {
  const [headMap, bodyMap] = useTexture([PORTRAIT.head.src, PORTRAIT.body.src], (ts) =>
    (Array.isArray(ts) ? ts : [ts]).forEach(prepare),
  );
  const eyeAtlas = useLoader(THREE.ImageLoader, PORTRAIT.eyes.src);

  const { headRef, bodyRef, eyesRef, eyeMaterial } = useCharacterRig({
    createEyePainter: () =>
      new PortraitEyePainter(eyeAtlas, PORTRAIT.eyes, [PORTRAIT.eyes.boxes[0].lit, PORTRAIT.eyes.boxes[1].lit]),
    maxYaw: P.maxYaw,
    maxPitch: P.maxPitch,
    bodyFollow: P.bodyFollow,
  });

  const geo = useMemo(() => {
    const { width: W, height: H } = PORTRAIT.image;
    const [bx, by] = toWorld(SPACE, W / 2, H / 2);
    return {
      bodySize: [W * SPACE.scale, H * SPACE.scale] as const,
      bodyPos: [bx, by, -0.01] as const,
      head: surfaceGrid(SPACE, PORTRAIT.head, [140, 160]),
      eyes: PORTRAIT.eyes.boxes.map((b, i) =>
        toAtlasCell(
          surfaceGrid(SPACE, { x: b.x, y: b.y, width: PORTRAIT.eyes.width, height: PORTRAIT.eyes.height }, [12, 16], EYE_LIFT),
          i,
          2,
        ),
      ),
    };
  }, []);

  const mat = useMemo(
    () => ({
      body: new THREE.MeshBasicMaterial({
        map: bodyMap,
        alphaMap: bottomFadeTexture(P.fadeStart),
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
      head: new THREE.MeshBasicMaterial({ map: headMap, transparent: true, toneMapped: false }),
    }),
    [bodyMap, headMap],
  );

  useEffect(
    () => () => {
      geo.head.dispose();
      geo.eyes.forEach((g) => g.dispose());
      mat.body.alphaMap?.dispose();
      mat.body.dispose();
      mat.head.dispose();
    },
    [geo, mat],
  );

  return (
    <group ref={bodyRef}>
      <mesh position={geo.bodyPos} material={mat.body} renderOrder={0}>
        <planeGeometry args={[geo.bodySize[0], geo.bodySize[1]]} />
      </mesh>

      <group ref={headRef}>
        <mesh geometry={geo.head} material={mat.head} renderOrder={1} />
        <group ref={eyesRef}>
          {geo.eyes.map((g, i) => (
            <mesh key={i} geometry={g} material={eyeMaterial} renderOrder={2} />
          ))}
        </group>
      </group>
    </group>
  );
}
