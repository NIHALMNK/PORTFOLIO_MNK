'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import { HERO_COLORS } from '../../config';
import { useCharacterRig } from './useCharacterRig';

/**
 * Built-in hooded robot bust (no assets needed): glossy green helmet shell,
 * black visor with pixel-LED eyes, headphones, ribbed neck, high-collar jacket.
 * Head radius ≈ 1 unit; head centre at the origin.
 */

const SHELL_SCALE = new THREE.Vector3(0.95, 1.12, 1);
const VISOR_R = 1.015;

/** Point + facing angle on the visor surface for an eye at local (x, y). */
function onVisor(x: number, y: number) {
  const a = SHELL_SCALE.x * VISOR_R;
  const b = SHELL_SCALE.y * VISOR_R;
  const c = SHELL_SCALE.z * VISOR_R;
  const z = c * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (y / b) ** 2));
  const yaw = Math.atan2(x / (a * a), z / (c * c));
  const pitch = -Math.atan2(y / (b * b), z / (c * c));
  return { position: [x, y, z + 0.012] as const, rotation: [pitch, yaw, 0] as const };
}

const EYES = [onVisor(-0.25, 0.04), onVisor(0.25, 0.04)];

/** Hood collar profile (radius, height), lathed around the neck and open at the front. */
const COLLAR_PROFILE = [
  [0.7, -0.55],
  [0.74, -0.2],
  [0.8, 0.08],
  [0.9, 0.3],
  [1.04, 0.48],
  [1.12, 0.55],
].map(([r, y]) => new THREE.Vector2(r, y));
const COLLAR_GAP = 0.5; // radians left open at the front

export function ProceduralRobot() {
  const { headRef, bodyRef, eyesRef, eyeMaterial, glowMaterial } = useCharacterRig();

  const m = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({
        color: '#14a34a',
        metalness: 0.35,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
      visor: new THREE.MeshPhysicalMaterial({
        color: '#010302',
        metalness: 0.6,
        roughness: 0.1,
        envMapIntensity: 0.45,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
      }),
      metal: new THREE.MeshStandardMaterial({ color: '#141a17', metalness: 0.85, roughness: 0.32 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#9aa39e', metalness: 1, roughness: 0.18 }),
      neon: new THREE.MeshStandardMaterial({
        color: HERO_COLORS.neon,
        emissive: HERO_COLORS.neon,
        emissiveIntensity: 1.4,
        toneMapped: false,
      }),
      jacket: new THREE.MeshPhysicalMaterial({
        color: '#0a2716',
        roughness: 0.62,
        metalness: 0.05,
        clearcoat: 0.25,
        clearcoatRoughness: 0.5,
        side: THREE.DoubleSide,
      }),
      lining: new THREE.MeshStandardMaterial({ color: '#04100a', roughness: 0.9, side: THREE.BackSide }),
    }),
    [],
  );

  return (
    <group>
      {/* ------------------------------ body ------------------------------ */}
      <group ref={bodyRef} position={[0, 0, 0]}>
        <group position={[0, -1.75, 0]}>
          {/* ribbed mechanical neck */}
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[0, 0.72 - i * 0.11, 0]} material={i % 2 ? m.chrome : m.metal}>
              <cylinderGeometry args={[0.34 - i * 0.008, 0.36 - i * 0.008, i % 2 ? 0.05 : 0.08, 32]} />
            </mesh>
          ))}

          {/* high hood collar, open at the front */}
          <mesh position={[0, 0.2, 0]} material={m.jacket}>
            <latheGeometry args={[COLLAR_PROFILE, 56, COLLAR_GAP, Math.PI * 2 - COLLAR_GAP * 2]} />
          </mesh>
          <mesh position={[0, 0.18, 0]} scale={0.96} material={m.lining}>
            <latheGeometry args={[COLLAR_PROFILE, 56, COLLAR_GAP, Math.PI * 2 - COLLAR_GAP * 2]} />
          </mesh>

          {/* torso + shoulders */}
          <mesh position={[0, -1.05, 0]} scale={[2.15, 1.35, 1.08]} material={m.jacket}>
            <sphereGeometry args={[1, 48, 32]} />
          </mesh>
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 1.5, -0.55, 0]} scale={[0.82, 0.48, 0.78]} material={m.jacket}>
                <sphereGeometry args={[1, 32, 24]} />
              </mesh>
              {/* studs */}
              <mesh position={[side * 0.95, -0.35, 0.86]} material={m.chrome}>
                <sphereGeometry args={[0.055, 16, 12]} />
              </mesh>
              <mesh position={[side * 1.45, -0.2, 0.58]} material={m.chrome}>
                <sphereGeometry args={[0.05, 16, 12]} />
              </mesh>
            </group>
          ))}
          {/* zipper */}
          <mesh position={[0, -0.75, 1.02]} rotation={[-0.35, 0, 0]} material={m.metal}>
            <boxGeometry args={[0.05, 1.1, 0.03]} />
          </mesh>
        </group>

        {/* -------------------------------- head -------------------------------- */}
        <group ref={headRef}>
          <mesh scale={SHELL_SCALE} material={m.shell}>
            <sphereGeometry args={[1, 64, 48]} />
          </mesh>
          {/* visor: front patch of a slightly larger ellipsoid */}
          <mesh scale={SHELL_SCALE} material={m.visor}>
            <sphereGeometry args={[VISOR_R, 64, 48, Math.PI / 2 - 0.66, 1.32, 0.72, 1.7]} />
          </mesh>

          {/* headphones */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.9, 0.02, -0.02]} rotation={[0, 0, Math.PI / 2]}>
              <mesh material={m.metal}>
                <cylinderGeometry args={[0.34, 0.36, 0.22, 40]} />
              </mesh>
              <mesh position={[0, side * -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.neon}>
                <torusGeometry args={[0.3, 0.022, 12, 48]} />
              </mesh>
              <mesh position={[0, side * -0.13, 0]} material={m.chrome}>
                <cylinderGeometry args={[0.17, 0.2, 0.05, 32]} />
              </mesh>
            </group>
          ))}

          {/* pixel-LED eyes + soft glow */}
          <group ref={eyesRef}>
            {EYES.map((e, i) => (
              <group key={i} position={e.position} rotation={e.rotation}>
                <mesh material={glowMaterial} position={[0, 0, -0.004]}>
                  <planeGeometry args={[1.1, 1.1]} />
                </mesh>
                <mesh material={eyeMaterial}>
                  <planeGeometry args={[0.36, 0.5]} />
                </mesh>
              </group>
            ))}
          </group>
          {/* faint green light from the eyes onto the visor */}
          <pointLight position={[0, 0.05, 1.4]} color={HERO_COLORS.neon} intensity={1.2} distance={3} />
        </group>
      </group>
    </group>
  );
}
