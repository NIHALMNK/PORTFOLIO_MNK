/**
 * Splash TIMELINE, in milliseconds from mount.
 *   Stage 1  0.0s – 1.5s  desktop fades in, CRT power-on
 *   Stage 2  1.5s – 3.5s  "Opening..." progress bar + camera zoom into the screen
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
  /** Progress bar 0% → 100% duration. */
  progressDuration: 1650,
  /** Camera zoom start + duration. */
  zoomAt: 1550,
  zoomDuration: 1900,
  /** Loading UI fades to plain dark so the terminal hand-off is seamless. */
  loadingFadeOutAt: 3150,
  /** Full-screen terminal takes over. */
  terminalAt: 3450,
  terminalFadeDuration: 300,
  /** Delay after the terminal appears before typing starts. */
  typingDelay: 250,
  /** Average delay per typed character (±40% random jitter is added). */
  charDelay: 75,
  /** Pause between the last character and the simulated Enter key. */
  enterPause: 300,
  /** After the globe starts, when "Enter Site →" fades in. */
  ctaDelay: 1300,
  /** When the small "Skip" button becomes visible. */
  skipVisibleAt: 700,
  /** Fade-out duration when the splash completes. */
  exitDuration: 600,
} as const;

export type Timeline = typeof TIMELINE;
