/* ==========================================================================
 * SPLASH SCREEN CONFIG — everything you might want to tweak lives here.
 * ========================================================================== */

/**
 * 1) GLOBE WORDS
 * The phrases that wrap around the typographic globe. Add, remove or reorder
 * freely — the globe re-flows automatically. Short-to-medium phrases look best.
 * (You can also override this per-instance with the `words` prop.)
 */
export const DEVELOPER_WORDS: string[] = [
  'Hello World',
  'Nihal | Developer',
  'Full-Stack Developer',
  'React.js',
  'Next.js',
  'Node.js',
  'TypeScript',
  'JavaScript',
  'MongoDB',
  'Express.js',
  'Docker',
  'AWS',
  'Clean Architecture',
  'REST APIs',
  'Tailwind CSS',
  'Git',
  'System Design',
  'MERN Stack',
  'PostgreSQL',
  'CI/CD',
  'Problem Solver',
  'UI Engineering',
];

/** 2) TERMINAL TEXT */
export const TERMINAL = {
  /** Window title shown in the terminal's title bar. */
  title: 'nihal@dev: ~',
  /** The prompt printed before the typed command. e.g. 'C:\\Users\\Nihal> ' */
  prompt: 'nihal@dev:~$ ',
  /** What gets auto-typed. */
  command: 'hello world',
  /** Text shown on the monitor while "booting". */
  loadingLabel: 'Opening...',
};

/** 3) COLORS — desktop rig, monitor UI and terminal. */
export const COLORS = {
  background: '#050a07', // page background behind the desktop rig
  outline: '#4ade80', // crisp line-art strokes
  outlineSoft: '#86efac', // highlights, text glow, loading label
  fill: '#0a1a10', // dark green-tinted body fills
  screenOff: '#020604', // monitor glass before power-on
  screenOn: '#03140a', // monitor glass after power-on (loading UI bg)
  terminalBg: '#0a0a0a', // full-screen terminal background
  terminalBar: '#141414', // terminal title bar
  prompt: '#4ade80', // prompt + typed text
};

/**
 * 4) GLOBE PALETTE — "Earth-like" distribution:
 *   ocean  → blues, land → greens, deserts (sub-tropical land) → oranges.
 */
export const GLOBE_PALETTE = {
  ocean: ['#38bdf8', '#3b82f6'],
  land: ['#4ade80', '#22c55e'],
  desert: ['#fb923c', '#f97316'],
};

/** 5) GLOBE MOTION / LOOK */
export const GLOBE = {
  /** Fraction of the available (min(width, height)) space the globe uses. */
  sizeRatio: 0.84,
  /** Max globe diameter in CSS px (keeps it tasteful on huge screens). */
  maxDiameter: 620,
  /** Rotation speed in radians / second (positive = text scrolls left→right). */
  rotationSpeed: 0.32,
  /** How long the globe takes to "expand" in after Enter (ms). */
  revealDuration: 1400,
  /** Font used for the words. */
  fontFamily:
    '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
  fontWeight: 600,
};

/**
 * 6) TIMELINE (milliseconds from mount).
 * Defaults follow the 4-stage brief:
 *   Stage 1  0.0s – 1.5s  desktop fades in, CRT power-on
 *   Stage 2  1.5s – 3.5s  "Opening..." progress bar + camera zoom into screen
 *   Stage 3  3.5s – 5.0s  terminal, auto-typing, auto-Enter
 *   Stage 4  5.0s +       typographic globe reveal, then the CTA button
 */
export const TIMELINE = {
  /** Desktop rig fade/slide-in duration. */
  sceneFadeIn: 450,
  /** When the CRT scanline starts + how long the power-on effect takes. */
  powerOnAt: 400,
  powerOnDuration: 900,
  /** When "Opening..." + the progress bar appear. */
  loadingAt: 1500,
  /** How long the progress bar takes to go 0% → 100%. */
  progressDuration: 1650,
  /** When the camera zoom starts, and how long it takes. */
  zoomAt: 1550,
  zoomDuration: 1900,
  /** When the loading UI fades to plain dark (so the hand-off is seamless). */
  loadingFadeOutAt: 3150,
  /** When the full-screen terminal takes over. */
  terminalAt: 3450,
  terminalFadeDuration: 300,
  /** Delay after the terminal appears before typing starts. */
  typingDelay: 250,
  /** Average delay per typed character (a little random jitter is added). */
  charDelay: 75,
  /** Pause between the last character and the simulated Enter key. */
  enterPause: 300,
  /** After the globe starts revealing, when the "Enter Site →" button fades in. */
  ctaDelay: 1300,
  /** When the small "Skip" button becomes visible. */
  skipVisibleAt: 700,
  /** Fade-out duration when the splash completes. */
  exitDuration: 600,
};

/* ---------------------------------------------------------------------------
 * Desktop SVG geometry (viewBox units). The HTML screen overlay and the
 * zoom-math both derive from SCREEN_RECT, so if you redraw the monitor,
 * just keep this rect in sync with the glass area.
 * ------------------------------------------------------------------------- */
export const SCENE_VIEWBOX = { width: 800, height: 500 };
export const SCREEN_RECT = { x: 240, y: 55, width: 340, height: 212.5 }; // 16:10 glass
