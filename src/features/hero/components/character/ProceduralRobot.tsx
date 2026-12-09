'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { HERO_COLORS } from '../../config';
import {
  COLLAR,
  HELMET,
  collarEdgeGeometry,
  collarGeometry,
  helmetGeometry,
  onHelmet,
  torsoFront,
  torsoTube,
  TORSO,
  VISOR,
  visorGeometry,
  visorRimGeometry,
} from '../../lib/robotGeometry';
import { useCharacterRig } from './useCharacterRig';

/**
 * Built-in robot bust (no assets needed), modelled on the NIHAL-MNK character
 * art: glossy emerald egg helmet with a full black visor and square pixel-LED
 * eyes, black studio headphones, ribbed black neck, tall split funnel collar
 * and an emerald tech jacket with black shoulder panels, studs and buckles.
 * Head centre at the origin; the head is ~2.4 units tall.
 */

const EYE = { x: 0.39, y: 0.04, w: 0.34, h: 0.37 };
const EYES = [onHelmet(-EYE.x, EYE.y, VISOR.inflate, 0.02), onHelmet(EYE.x, EYE.y, VISOR.inflate, 0.02)];
const CHIN_PORT = onHelmet(0, -1.11, 1, 0.005);
const CUP_X = HELMET.w + 0.02;

const NECK_TOP = -1.08;
const STUDS: [number, number][] = [
  [0.78, -2.12],
  [1.02, -2.26],
];

export function ProceduralRobot() {
  const { headRef, bodyRef, eyesRef, eyeMaterial, glowMaterial } = useCharacterRig();

  const geo = useMemo(
    () => ({
      helmet: helmetGeometry(),
      visor: visorGeometry(),
      rim: visorRimGeometry(),
      collar: collarGeometry(),
      collarEdge: collarEdgeGeometry(),
      zipper: torsoTube(
        [
          [0, -2.05],
          [0, -2.6],
          [0, -3.2],
          [0, -3.9],
        ],
        0.026,
      ),
      cords: [-1, 1].map((s) =>
        torsoTube(
          [
            [s * 0.3, -2.0],
            [s * 0.33, -2.35],
            [s * 0.35, -2.75],
          ],
          0.014,
          0.03,
        ),
      ),
      hoses: [-1, 1].map(
        (s) =>
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              new THREE.Vector3(s * 0.2, NECK_TOP + 0.05, 0.05),
              new THREE.Vector3(s * 0.34, -1.5, 0.12),
              new THREE.Vector3(s * 0.4, -2.0, 0.18),
            ]),
            32,
            0.045,
            10,
            false,
          ),
      ),
    }),
    [],
  );

  const m = useMemo(
    () => ({
      shell: new THREE.MeshPhysicalMaterial({
        color: '#0a5a2e',
        metalness: 0.15,
        roughness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.3,
      }),
      visor: new THREE.MeshPhysicalMaterial({
        color: '#000101',
        metalness: 0.4,
        roughness: 0.04,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        envMapIntensity: 1.1,
      }),
      gloss: new THREE.MeshPhysicalMaterial({
        color: '#070908',
        metalness: 0.55,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
      darkMetal: new THREE.MeshStandardMaterial({ color: '#242a27', metalness: 0.9, roughness: 0.3 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#b5bdb8', metalness: 1, roughness: 0.16 }),
      jacket: new THREE.MeshPhysicalMaterial({
        color: '#0a3f22',
        roughness: 0.74,
        sheen: 0.4,
        sheenColor: new THREE.Color('#2f9a5a'),
        sheenRoughness: 0.55,
      }),
      lining: new THREE.MeshPhysicalMaterial({
        color: '#05301a',
        roughness: 0.8,
        sheen: 0.5,
        sheenColor: new THREE.Color('#1f7a43'),
        side: THREE.BackSide,
      }),
      panel: new THREE.MeshStandardMaterial({ color: '#0a0d0b', roughness: 0.78, metalness: 0.05 }),
    }),
    [],
  );

  useEffect(
    () => () => {
      for (const g of Object.values(geo).flat()) g.dispose();
      for (const mat of Object.values(m)) mat.dispose();
    },
    [geo, m],
  );

  return (
    <group>
      {/* ------------------------------ body ------------------------------ */}
      <group ref={bodyRef}>
        {/* ribbed black neck (vertebra stack) + side hoses */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = NECK_TOP - 0.03 - i * 0.11;
          const thick = i % 2 === 0;
          return (
            <mesh key={i} position={[0, y, 0.02]} scale={[1, 1, 0.82]} material={thick ? m.gloss : m.darkMetal}>
              <cylinderGeometry args={[thick ? 0.3 : 0.25, thick ? 0.27 : 0.25, thick ? 0.075 : 0.03, 28]} />
            </mesh>
          );
        })}
        {geo.hoses.map((g, i) => (
          <mesh key={i} geometry={g} material={m.gloss} />
        ))}

        {/* tall split funnel collar: fabric outside, darker lining inside, rolled edge */}
        <mesh geometry={geo.collar} material={m.jacket} />
        <mesh geometry={geo.collar} material={m.lining} />
        <mesh geometry={geo.collarEdge} material={m.jacket} />

        {/* torso */}
        <mesh position={[0, TORSO.y, 0]} scale={[TORSO.rx, TORSO.ry, TORSO.rz]} material={m.jacket}>
          <sphereGeometry args={[1, 56, 36]} />
        </mesh>
        {/* dark inner layer visible between the lapels */}
        <mesh position={[0, COLLAR.baseY + 0.1, 0.12]} scale={[0.5, 0.3, 0.55]} material={m.panel}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>

        {[-1, 1].map((side) => (
          <group key={side}>
            {/* black upper-arm panel under a green shoulder cap */}
            <mesh position={[side * 1.74, -2.62, 0]} scale={[0.56, 0.78, 0.72]} material={m.panel}>
              <sphereGeometry args={[1, 32, 24]} />
            </mesh>
            <mesh
              position={[side * 1.48, -2.08, 0]}
              rotation={[0, 0, side * -0.38]}
              scale={[0.74, 0.3, 0.76]}
              material={m.jacket}
            >
              <sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh
              position={[side * 1.48, -2.08, 0]}
              rotation={[0, 0, side * -0.38]}
              scale={[0.74, 0.1, 0.76]}
              material={m.jacket}
            >
              <sphereGeometry args={[1, 40, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
            </mesh>

            {/* buckle clip on the shoulder cap */}
            <group position={[side * 1.4, -1.84, 0.4]} rotation={[-0.5, 0, side * -0.38]}>
              <mesh material={m.chrome}>
                <boxGeometry args={[0.22, 0.05, 0.1]} />
              </mesh>
              <mesh position={[0, -0.02, 0.06]} material={m.gloss}>
                <boxGeometry args={[0.26, 0.04, 0.03]} />
              </mesh>
            </group>

            {/* studs: black ring + chrome centre */}
            {STUDS.map(([x, y], i) => {
              const z = torsoFront(side * x, y);
              return (
                <group key={i} position={[side * x, y, z]} rotation={[-0.55, side * 0.45, 0]}>
                  <mesh rotation={[Math.PI / 2, 0, 0]} material={m.gloss}>
                    <cylinderGeometry args={[0.065, 0.07, 0.04, 20]} />
                  </mesh>
                  <mesh position={[0, 0, 0.025]} material={m.chrome}>
                    <sphereGeometry args={[0.035, 14, 10]} />
                  </mesh>
                </group>
              );
            })}
          </group>
        ))}

        {/* zipper + pull, drawcords with aglets */}
        <mesh geometry={geo.zipper} material={m.gloss} />
        <mesh position={[0, -2.55, torsoFront(0, -2.55, 0.05)]} rotation={[-0.5, 0, 0]} material={m.chrome}>
          <boxGeometry args={[0.07, 0.16, 0.025]} />
        </mesh>
        {geo.cords.map((g, i) => (
          <mesh key={i} geometry={g} material={m.gloss} />
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.35, -2.8, torsoFront(s * 0.35, -2.8, 0.03)]} material={m.gloss}>
            <cylinderGeometry args={[0.022, 0.022, 0.1, 10]} />
          </mesh>
        ))}

        {/* -------------------------------- head -------------------------------- */}
        <group ref={headRef}>
          <mesh geometry={geo.helmet} material={m.shell} />
          <mesh geometry={geo.visor} material={m.visor} />
          <mesh geometry={geo.rim} material={m.shell} />

          {/* small crown vents */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.42, 1.03, 0.25]} rotation={[0.5, s * -0.6, 0]} material={m.gloss}>
              <boxGeometry args={[0.1, 0.035, 0.05]} />
            </mesh>
          ))}

          {/* chin port */}
          <mesh position={CHIN_PORT.position} rotation={CHIN_PORT.rotation} material={m.gloss}>
            <circleGeometry args={[0.045, 20]} />
          </mesh>

          {/* headphones: glossy black cups with ridged outer rings */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * CUP_X, -0.06, -0.02]} rotation={[0, 0, Math.PI / 2]}>
              <mesh position={[0, side * 0.02, 0]} material={m.gloss}>
                <cylinderGeometry args={[0.36, 0.38, 0.16, 48]} />
              </mesh>
              {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0, side * -(0.1 + i * 0.045), 0]} rotation={[Math.PI / 2, 0, 0]} material={m.gloss}>
                  <torusGeometry args={[0.31 - i * 0.03, 0.022, 10, 48]} />
                </mesh>
              ))}
              <mesh position={[0, side * -0.15, 0]} material={m.gloss}>
                <cylinderGeometry args={[0.24, 0.27, 0.12, 40]} />
              </mesh>
              <mesh position={[0, side * -0.215, 0]} material={m.chrome}>
                <cylinderGeometry args={[0.07, 0.07, 0.015, 24]} />
              </mesh>
            </group>
          ))}

          {/* pixel-LED eyes + soft glow */}
          <group ref={eyesRef}>
            {EYES.map((e, i) => (
              <group key={i} position={e.position} rotation={e.rotation}>
                <mesh material={glowMaterial} position={[0, 0, -0.006]}>
                  <planeGeometry args={[0.95, 0.95]} />
                </mesh>
                <mesh material={eyeMaterial}>
                  <planeGeometry args={[EYE.w, EYE.h]} />
                </mesh>
              </group>
            ))}
          </group>
          {/* faint lime spill from the eyes onto the visor */}
          <pointLight position={[0, 0.05, 1.5]} color={HERO_COLORS.led} intensity={1.4} distance={3} />
        </group>
      </group>
    </group>
  );
}
