/**
 * Ambient audio.
 * Drop a loopable file in /public/audio/ and set `src` (e.g. '/audio/ambient.mp3').
 * With `src: null`, a soft sci-fi drone is synthesized with the Web Audio API
 * instead, so no asset is required.
 */
export const AUDIO_CONFIG = {
  src: null as string | null,
  /** Master volume 0–1. */
  volume: 0.35,
  /** Fade in/out time (seconds). */
  fade: 0.8,
};
