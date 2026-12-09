'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AUDIO_CONFIG } from '../config';
import { createAmbientEngine, type AmbientEngine } from '../lib/ambientEngine';

/** On/off ambient audio. The engine is created on the first toggle (user gesture). */
export function useAmbientAudio() {
  const [enabled, setEnabled] = useState(false);
  const engine = useRef<AmbientEngine | null>(null);
  const on = useRef(false);

  const toggle = useCallback(() => {
    engine.current ??= createAmbientEngine(AUDIO_CONFIG);
    on.current = !on.current;
    if (on.current) void engine.current.start();
    else engine.current.stop();
    setEnabled(on.current);
  }, []);

  useEffect(
    () => () => {
      engine.current?.dispose();
      engine.current = null;
      on.current = false;
    },
    [],
  );

  const level = useCallback(() => engine.current?.level() ?? 0, []);

  return { enabled, toggle, level };
}
