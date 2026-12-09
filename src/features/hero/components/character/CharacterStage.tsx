'use client';

import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CHARACTER_CONFIG, HERO_COLORS, STAGE_CAMERA } from '../../config';
import { GltfRobot } from './GltfRobot';
import { PortraitRobot } from './PortraitRobot';
import { ProceduralRobot } from './ProceduralRobot';

/**
 * The transparent WebGL layer holding the character. Loaded lazily (three.js
 * is large) and paused while `active` is false.
 */
export default function CharacterStage({ active }: { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: STAGE_CAMERA.fov, position: [0, STAGE_CAMERA.y, STAGE_CAMERA.z], near: 0.1, far: 60 }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <ResponsiveCamera />
      <StudioEnvironment />
      <Lights />
      <Suspense fallback={null}>
        {CHARACTER_CONFIG.modelUrl ? (
          <GltfRobot url={CHARACTER_CONFIG.modelUrl} />
        ) : CHARACTER_CONFIG.variant === 'portrait' ? (
          <PortraitRobot />
        ) : (
          <ProceduralRobot />
        )}
      </Suspense>
    </Canvas>
  );
}

/** Pull the camera back on tall/narrow screens so the bust still fits. */
function ResponsiveCamera() {
  const camera = useThree((s) => s.camera);
  const aspect = useThree((s) => s.size.width / s.size.height);
  useEffect(() => fitCamera(camera, aspect), [camera, aspect]);
  return null;
}

/** Soft reflections from a procedural room (no HDR download needed). */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => applyRoomEnvironment(gl, scene, 0.35), [gl, scene]);
  return null;
}

function fitCamera(camera: THREE.Camera, aspect: number) {
  camera.position.setZ(aspect < 0.8 ? STAGE_CAMERA.z + (0.8 - aspect) * 9 : STAGE_CAMERA.z);
}

/** Sets scene.environment from a PMREM'd RoomEnvironment; returns cleanup. */
function applyRoomEnvironment(gl: THREE.WebGLRenderer, scene: THREE.Scene, intensity: number) {
  const pmrem = new THREE.PMREMGenerator(gl);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = intensity;
  return () => {
    scene.environment = null;
    env.dispose();
    pmrem.dispose();
    room.dispose();
  };
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.12} />
      {/* key light, top-front */}
      <directionalLight position={[2.5, 4, 6]} intensity={1.6} color="#e9fff0" />
      {/* strong green rim lights from behind: the neon edge glow */}
      <pointLight position={[-3.6, 1.4, -2.2]} color={HERO_COLORS.neon} intensity={55} distance={14} />
      <pointLight position={[3.6, 1.4, -2.2]} color={HERO_COLORS.neon} intensity={55} distance={14} />
      {/* green bounce from the mist below */}
      <pointLight position={[0, -3.6, 2.5]} color={HERO_COLORS.neonAlt} intensity={9} distance={10} />
    </>
  );
}
