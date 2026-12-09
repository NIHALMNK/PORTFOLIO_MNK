'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import DesktopSetup from './DesktopSetup';
import TerminalScreen from './TerminalScreen';
import WordGlobe from './WordGlobe';
import {
  COLORS,
  DEVELOPER_WORDS,
  SCENE_VIEWBOX,
  SCREEN_RECT,
  TERMINAL,
  TIMELINE,
} from './config';
import './splash.css';

/**
 * <SplashScreen onComplete={() => setShowSplash(false)} />
 *
 * Full-screen intro, in 4 stages (timings in ./config.ts → TIMELINE):
 *   1. Line-art desktop rig fades in, monitor powers on with a CRT scanline.
 *   2. "Opening..." progress bar while the camera zooms into the monitor glass.
 *   3. Full-screen terminal auto-types `hello world` and presses Enter.
 *   4. A rotating typographic globe of your stack expands; "Enter Site →" fades in.
 *
 * Exit: "Enter Site →", "Skip", Esc, or Enter (once the CTA is visible) all
 * fade the splash out and then call `onComplete`.
 */

export type SplashScreenProps = {
  /** Called after the exit fade finishes. Unmount the splash here. */
  onComplete?: () => void;
  /** Words on the globe. Defaults to DEVELOPER_WORDS in config.ts. */
  words?: string[];
  /** Terminal prompt, e.g. 'C:\\Users\\Nihal> '. */
  prompt?: string;
  /** Text auto-typed into the terminal. */
  command?: string;
  /** Terminal window title. */
  title?: string;
  /** Show the small "Skip" button during the intro. Default true. */
  showSkip?: boolean;
  /**
   * If set, automatically complete this many ms after the globe appears.
   * Leave undefined to wait for the user to click "Enter Site →".
   */
  autoCompleteAfter?: number;
  /** Label of the call-to-action button. */
  ctaLabel?: string;
};

type Flags = {
  sceneIn: boolean;
  poweredOn: boolean;
  loading: boolean;
  zooming: boolean;
  loadingFadedOut: boolean;
  terminal: boolean;
  sceneGone: boolean;
  skipVisible: boolean;
};

const ALL_ON: Flags = {
  sceneIn: true,
  poweredOn: true,
  loading: true,
  zooming: true,
  loadingFadedOut: true,
  terminal: true,
  sceneGone: true,
  skipVisible: true,
};

function usePrefersReducedMotion() {
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  return reduced;
}

/**
 * Camera-zoom maths: returns the transform that makes the monitor glass cover
 * the whole viewport. Computed from layout sizes (not getBoundingClientRect),
 * so it stays correct if the window is resized mid-zoom.
 */
function computeZoom(sceneEl: HTMLElement): CSSProperties {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cw = sceneEl.offsetWidth;
  const ch = sceneEl.offsetHeight;
  const left = (vw - cw) / 2; // scene is centred by flexbox
  const top = (vh - ch) / 2;

  const kx = cw / SCENE_VIEWBOX.width;
  const ky = ch / SCENE_VIEWBOX.height;
  const screenW = SCREEN_RECT.width * kx;
  const screenH = SCREEN_RECT.height * ky;
  const originX = (SCREEN_RECT.x + SCREEN_RECT.width / 2) * kx; // relative to scene
  const originY = (SCREEN_RECT.y + SCREEN_RECT.height / 2) * ky;

  // "cover" — the glass fills 100% of the window, slight overshoot hides the bezel edge.
  const scale = Math.max(vw / screenW, vh / screenH) * 1.04;
  const tx = vw / 2 - (left + originX);
  const ty = vh / 2 - (top + originY);

  return {
    transformOrigin: `${originX}px ${originY}px`,
    transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
  };
}

export default function SplashScreen({
  onComplete,
  words = DEVELOPER_WORDS,
  prompt = TERMINAL.prompt,
  command = TERMINAL.command,
  title = TERMINAL.title,
  showSkip = true,
  autoCompleteAfter,
  ctaLabel = 'Enter Site',
}: SplashScreenProps) {
  const reducedMotion = usePrefersReducedMotion();
  const [flags, setFlags] = useState<Flags>(() =>
    reducedMotion
      ? ALL_ON
      : {
          sceneIn: false,
          poweredOn: false,
          loading: false,
          zooming: false,
          loadingFadedOut: false,
          terminal: false,
          sceneGone: false,
          skipVisible: false,
        },
  );
  const [globe, setGlobe] = useState(false);
  const [ctaVisible, setCtaVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [zoomStyle, setZoomStyle] = useState<CSSProperties>({});

  const sceneRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  /* ---------------------------- master timeline ---------------------------- */
  useEffect(() => {
    if (reducedMotion) return;
    const on = (key: keyof Flags, at: number) =>
      window.setTimeout(() => setFlags((f) => ({ ...f, [key]: true })), at);

    const timers = [
      on('sceneIn', 30),
      on('poweredOn', TIMELINE.powerOnAt),
      on('loading', TIMELINE.loadingAt),
      on('zooming', TIMELINE.zoomAt),
      on('loadingFadedOut', TIMELINE.loadingFadeOutAt),
      on('terminal', TIMELINE.terminalAt),
      on('sceneGone', TIMELINE.terminalAt + TIMELINE.terminalFadeDuration + 120),
      on('skipVisible', TIMELINE.skipVisibleAt),
    ];
    return () => timers.forEach(clearTimeout);
  }, [reducedMotion]);

  /* ------------------------------ camera zoom ------------------------------ */
  useLayoutEffect(() => {
    if (!flags.zooming || flags.sceneGone || !sceneRef.current) return;
    const update = () => sceneRef.current && setZoomStyle(computeZoom(sceneRef.current));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [flags.zooming, flags.sceneGone]);

  /* ------------------------------- completion ------------------------------ */
  const complete = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    window.setTimeout(() => onCompleteRef.current?.(), TIMELINE.exitDuration);
  }, []);

  const handleEnter = useCallback(() => setGlobe(true), []);

  useEffect(() => {
    if (!globe) return;
    const timers = [window.setTimeout(() => setCtaVisible(true), reducedMotion ? 0 : TIMELINE.ctaDelay)];
    if (autoCompleteAfter != null) timers.push(window.setTimeout(complete, autoCompleteAfter));
    return () => timers.forEach(clearTimeout);
  }, [globe, reducedMotion, autoCompleteAfter, complete]);

  // Keyboard: Esc skips at any time, Enter continues once the CTA is shown.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') complete();
      else if (e.key === 'Enter' && ctaVisible) complete();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ctaVisible, complete]);

  // Lock page scroll while the splash is up.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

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
      aria-label="Intro animation"
    >
      {/* ------------------------- Stage 1 + 2: desktop ------------------------ */}
      {!flags.sceneGone && (
        <div className="absolute inset-0 flex items-center justify-center">
          {/* ambient glow behind the rig */}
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
              <DesktopSetup
                ref={sceneRef}
                poweredOn={flags.poweredOn}
                loading={flags.loading}
                loadingFadedOut={flags.loadingFadedOut}
                powerOnDuration={TIMELINE.powerOnDuration}
                progressDuration={TIMELINE.progressDuration}
              />
            </div>
          </div>
        </div>
      )}

      {/* ---------------------- Stage 3 + 4: terminal + globe ------------------- */}
      {flags.terminal && (
        <div
          className="splash-fade-in absolute inset-0"
          style={{ animationDuration: `${reducedMotion ? 0 : TIMELINE.terminalFadeDuration}ms` }}
        >
          <TerminalScreen
            active
            instant={reducedMotion}
            prompt={prompt}
            command={command}
            title={title}
            onEnter={handleEnter}
          >
            <WordGlobe words={words} active={globe} reducedMotion={reducedMotion} />
          </TerminalScreen>
        </div>
      )}

      {/* ------------------------------- controls ------------------------------ */}
      {showSkip && !ctaVisible && (
        <button
          type="button"
          onClick={complete}
          className="absolute right-4 bottom-4 z-10 rounded-full border border-[#4ade80]/25 px-3.5 py-1.5 font-mono text-xs tracking-wider text-[#86efac]/60 transition-all duration-500 hover:border-[#4ade80]/60 hover:text-[#86efac] focus-visible:ring-2 focus-visible:ring-[#4ade80]/60 focus-visible:outline-none sm:right-6 sm:bottom-6"
          style={{ opacity: flags.skipVisible ? 1 : 0 }}
        >
          Skip ⏭
        </button>
      )}

      <div
        className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-2 transition-all duration-700 ease-out sm:bottom-10"
        style={{
          opacity: ctaVisible ? 1 : 0,
          transform: ctaVisible ? 'translateY(0)' : 'translateY(10px)',
        }}
      >
        <button
          type="button"
          onClick={complete}
          tabIndex={ctaVisible ? 0 : -1}
          className="group pointer-events-auto rounded-full border border-[#4ade80]/50 bg-[#4ade80]/10 px-6 py-2.5 font-mono text-sm font-semibold tracking-wide text-[#86efac] shadow-[0_0_24px_-6px_#4ade80] backdrop-blur-sm transition-all duration-300 hover:border-[#4ade80] hover:bg-[#4ade80]/20 hover:shadow-[0_0_32px_-4px_#4ade80] focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none sm:text-base"
          style={{ pointerEvents: ctaVisible ? 'auto' : 'none' }}
        >
          {ctaLabel}{' '}
          <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">→</span>
        </button>
        <span className="hidden font-mono text-[11px] text-white/30 sm:block">press Enter ↵</span>
      </div>
    </div>
  );
}
