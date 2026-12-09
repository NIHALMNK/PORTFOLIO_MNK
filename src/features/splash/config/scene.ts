/**
 * Desktop SVG geometry (viewBox units). The HTML screen overlay and the camera
 * zoom maths both derive from SCREEN_RECT. If you redraw the monitor, keep this
 * rect in sync with the glass area.
 */
export const SCENE_VIEWBOX = { width: 800, height: 500 } as const;
export const SCREEN_RECT = { x: 240, y: 55, width: 340, height: 212.5 } as const; // 16:10 glass
