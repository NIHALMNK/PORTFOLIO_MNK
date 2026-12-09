'use client';

import dynamic from 'next/dynamic';

/**
 * three.js reads `window` on import and is heavy, so the 3D stage is loaded
 * in the browser only, in its own chunk (it downloads while the splash plays).
 */
const CharacterStage = dynamic(() => import('./CharacterStage'), { ssr: false });

export function Character({ active }: { active: boolean }) {
  return <CharacterStage active={active} />;
}
