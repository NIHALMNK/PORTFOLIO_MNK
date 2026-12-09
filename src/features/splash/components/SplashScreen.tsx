'use client';

import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { COLORS, DEVELOPER_WORDS, TERMINAL_TEXT, TIMELINE } from '../config';
import { useCameraZoom } from '../hooks/useCameraZoom';
import { useSplashKeyboard } from '../hooks/useSplashKeyboard';
import { useSplashTimeline } from '../hooks/useSplashTimeline';
import { useTypewriter } from '../hooks/useTypewriter';
import { DesktopScene } from './DesktopScene';
import { EnterSiteButton, SkipButton } from './SplashControls';
import { TerminalWindow } from './TerminalWindow';
import { WordGlobe } from './WordGlobe';
import '../styles/splash.css';

/**
 * Full-screen intro, in 4 stages (timings: config/timeline.ts):
 *   1. Line-art desktop rig fades in; the monitor powers on with a CRT scanline.
 *   2. "Opening..." progress bar while the camera zooms into the monitor glass.
 *   3. Full-screen terminal auto-types the command and presses Enter.
 *   4. A rotating typographic globe of your stack expands; "Enter Site →" fades in.
 *
 * Exit with "Enter Site →", "Skip", Esc, or Enter once the CTA shows. The splash
 * fades out, then calls `onComplete`. Prefer mounting it through <SplashProvider>.
 */
export type SplashScreenProps = {
  /** Called after the exit fade finishes. */
  onComplete?: () => void;
  /** Globe phrases. Defaults to DEVELOPER_WORDS (config/content.ts). */
  words?: readonly string[];
  prompt?: string;
  command?: string;
  title?: string;
  ctaLabel?: string;
  /** Show the small "Skip" button. Default true. */
  showSkip?: boolean;
  /** Auto-complete this many ms after the globe appears. Default: wait for the user. */
  autoCompleteAfter?: number;
};

export function SplashScreen({
  onComplete,
  words = DEVELOPER_WORDS,
  prompt = TERMINAL_TEXT.prompt,
  command = TERMINAL_TEXT.command,
  title = TERMINAL_TEXT.title,
  ctaLabel = TERMINAL_TEXT.ctaLabel,
  showSkip = true,
  autoCompleteAfter,
}: SplashScreenProps) {
  const reducedMotion = usePrefersReducedMotion();
  const flags = useSplashTimeline(reducedMotion);
  const sceneRef = useRef<HTMLDivElement>(null);
  const zoomStyle = useCameraZoom(sceneRef, flags.zooming && !flags.sceneGone);

  const { typed, entered } = useTypewriter({
    text: command,
    active: flags.terminal,
    instant: reducedMotion,
    startDelay: TIMELINE.typingDelay,
    charDelay: TIMELINE.charDelay,
    enterPause: TIMELINE.enterPause,
  });
  const showGlobe = entered; // Stage 4 starts the moment Enter is "pressed".

  const [ctaVisible, setCtaVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  /* ------------------------------- completion ------------------------------ */
  const notifyComplete = useEffectEvent(() => onComplete?.());
  const completedRef = useRef(false);
  const complete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
  }, []);

  useEffect(() => {
    if (!exiting) return;
    const id = window.setTimeout(() => notifyComplete(), TIMELINE.exitDuration);
    return () => clearTimeout(id);
  }, [exiting]);

  useEffect(() => {
    if (!showGlobe) return;
    const timers = [
      window.setTimeout(() => setCtaVisible(true), reducedMotion ? 0 : TIMELINE.ctaDelay),
    ];
    if (autoCompleteAfter != null) timers.push(window.setTimeout(complete, autoCompleteAfter));
    return () => timers.forEach(clearTimeout);
  }, [showGlobe, reducedMotion, autoCompleteAfter, complete]);

  useSplashKeyboard(complete, ctaVisible);
  useBodyScrollLock();

  /* -------------------------------- render --------------------------------- */
  return (
    <div
      className="fixed inset-0 z-[9999] overflow-hidden transition-opacity ease-out"
      style={{
        background: COLORS.background,
        opacity: exiting ? 0 : 1,
        transitionDuration: `${TIMELINE.exitDuration}ms`,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Intro animation"
    >
      {/* Stages 1 + 2: desktop rig, power-on, loading, camera zoom */}
      {!flags.sceneGone && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
            style={{
              opacity: flags.poweredOn ? 1 : 0.4,
              background: `radial-gradient(55% 45% at 50% 45%, ${COLORS.outline}1f 0%, transparent 70%)`,
            }}
          />
          <div
            style={{
              ...zoomStyle,
              transition: `transform ${TIMELINE.zoomDuration}ms cubic-bezier(0.65, 0, 0.25, 1)`,
            }}
          >
            <div
              className="transition-[opacity,transform] ease-out"
              style={{
                opacity: flags.sceneIn ? 1 : 0,
                transform: flags.sceneIn ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.97)',
                transitionDuration: `${TIMELINE.sceneFadeIn}ms`,
              }}
            >
              <DesktopScene
                ref={sceneRef}
                poweredOn={flags.poweredOn}
                loading={flags.loading}
                loadingFadedOut={flags.loadingFadedOut}
                powerOnDuration={TIMELINE.powerOnDuration}
                progressDuration={TIMELINE.progressDuration}
                loadingLabel={TERMINAL_TEXT.loadingLabel}
              />
            </div>
          </div>
        </div>
      )}

      {/* Stages 3 + 4: terminal, typing, globe */}
      {flags.terminal && (
        <div
          className="splash-fade-in absolute inset-0"
          style={{ animationDuration: `${reducedMotion ? 0 : TIMELINE.terminalFadeDuration}ms` }}
        >
          <TerminalWindow title={title} prompt={prompt} typed={typed} entered={entered}>
            <WordGlobe words={words} active={showGlobe} reducedMotion={reducedMotion} />
          </TerminalWindow>
        </div>
      )}

      {showSkip && !ctaVisible && <SkipButton visible={flags.skipVisible} onClick={complete} />}
      <EnterSiteButton visible={ctaVisible} label={ctaLabel} onClick={complete} />
    </div>
  );
}
