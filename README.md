# Portfolio — Splash Screen

Animated intro for the portfolio: line-art desktop → CRT power-on → "Opening..." + camera zoom →
terminal types `hello world` → rotating typographic globe of my stack → **Enter Site →**.

```bash
npm install
npm run dev
```

## Using it

```tsx
import SplashScreen from './components/SplashScreen';

const [showSplash, setShowSplash] = useState(true);

{showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
```

| Prop | Default | |
| --- | --- | --- |
| `onComplete` | — | Called after the exit fade (Enter Site / Skip / Esc / Enter). |
| `words` | `DEVELOPER_WORDS` | Phrases on the globe. |
| `prompt` / `command` / `title` | `nihal@dev:~$ ` / `hello world` / `nihal@dev: ~` | Terminal text. |
| `showSkip` | `true` | Small Skip button during the intro. |
| `autoCompleteAfter` | — | ms after the globe appears to auto-finish (otherwise waits for the user). |
| `ctaLabel` | `Enter Site` | CTA text. |

## Tweaking

Everything lives in [`src/components/SplashScreen/config.ts`](src/components/SplashScreen/config.ts):
the word list, colours, globe palette and speed, and the full stage-by-stage `TIMELINE` (ms).

| File | Role |
| --- | --- |
| `SplashScreen.tsx` | Orchestrates the timeline, camera zoom, skip/CTA, keyboard, exit. |
| `DesktopSetup.tsx` | SVG rig + monitor overlay (CRT flash, "Opening...", progress bar). |
| `TerminalScreen.tsx` | Full-screen terminal with auto-typing and block cursor. |
| `WordGlobe.tsx` | Canvas + `requestAnimationFrame` rotating word sphere. |
| `splash.css` | Keyframes (CRT power-on, cursor blink, scanlines). |

Next.js: the files start with `'use client'`, so you can drop the folder into `app/` projects as is.
Respects `prefers-reduced-motion` (jumps straight to a static globe).
