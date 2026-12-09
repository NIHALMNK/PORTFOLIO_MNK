'use client';

import { useLayoutEffect, useState, type CSSProperties, type RefObject } from 'react';
import { computeCameraZoom } from '../lib/zoom';

/**
 * Returns the transform style that zooms the desktop scene into the monitor
 * glass while `active`; recalculated on resize.
 */
export function useCameraZoom(sceneRef: RefObject<HTMLElement | null>, active: boolean): CSSProperties {
  const [style, setStyle] = useState<CSSProperties>({});

  useLayoutEffect(() => {
    if (!active) return;
    const update = () => {
      const el = sceneRef.current;
      if (!el) return;
      setStyle(
        computeCameraZoom(
          { width: window.innerWidth, height: window.innerHeight },
          { width: el.offsetWidth, height: el.offsetHeight },
        ),
      );
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [active, sceneRef]);

  return style;
}
