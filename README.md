# NIHAL-MNK: Creative Studio portfolio

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 · React Three Fiber · GSAP.

Opens with an animated intro: line-art desktop → CRT power-on → "Opening..." + camera zoom →
terminal types `hello world` → rotating typographic globe of the stack → **Enter Site →**,
then a cyberpunk HUD hero with a cursor-tracking 3D robot.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # ESLint (next/core-web-vitals + typescript)
npm run typecheck
```

## Architecture

Feature-based: `app/` only holds routes and composition, and each feature owns its components,
hooks, pure logic and config behind a single public `index.ts`.

```
src/
├─ app/                      # Routes only: layout.tsx (fonts, providers), page.tsx, globals.css (tokens)
├─ config/site.ts            # site name, title, description, theme colour
├─ features/
│  ├─ splash/                # intro animation (desktop → terminal → word globe)
│  ├─ hero/                  # HUD landing hero
│  │  ├─ config/             # content.ts (copy) · character.ts (3D / .glb) · theme.ts
│  │  ├─ components/
│  │  │  ├─ HeroSection.tsx  # composition + depth order + GSAP intro
│  │  │  ├─ background/      # RadarRings (canvas), Atmosphere (mist)
│  │  │  ├─ title/           # DistortedTitle (metal text + smoky cursor distortion)
│  │  │  ├─ character/       # CharacterStage (R3F), ProceduralRobot, GltfRobot,
│  │  │  │                   # useCharacterRig (tracking + blinks), LedEyeRig
│  │  │  └─ hud/             # TopBar, CornerFrame, SideBadges, ScrollTelemetry,
│  │  │                      # SectionReadout, StackNavigator, BottomNav, ScrollCue
│  │  ├─ lib/                # pure TS: radar.ts, ledEyes.ts, layout.ts, robotGeometry.ts
│  │  └─ styles/hero.css
│  ├─ cursor/                # CustomCursor: neon circle replacing the mouse pointer (config.ts: size, follow)
│  ├─ navigation/            # SECTIONS config + NavigationProvider (shared active section)
│  └─ audio/                 # AudioToggle (animated waveform) + Web Audio engine
├─ hooks/                    # usePointer, useAnimationFrame, usePrefersReducedMotion, useBodyScrollLock
└─ lib/                      # pointer.ts (global pointer store), math.ts, cn.ts
```

Conventions:
- **Server components by default.** Only interactive leaves are `'use client'`.
- **Features import each other only through `index.ts`.**
- **Logic that isn't React lives in `lib/`** (radar drawing, LED eye painting, zoom maths, globe layout).
- **One pointer listener for everything.** `lib/pointer.ts` is a mutable store read inside
  animation loops, so cursor tracking never causes React re-renders.
- **Config, not code, for tweaks.** Each feature has a `config/` folder.

## Hero: what's where

| Effect | Implementation |
| --- | --- |
| Robot follows the cursor, `^ ^` blinks every 4–6 s and on click | `character/useCharacterRig.ts` (damped yaw/pitch, body parallax, idle sway) + `LedEyeRig.ts` (canvas pixel-LED texture) |
| The character (your artwork) | `character/PortraitRobot.tsx`: body layer + head layer wrapped onto a helmet-shaped surface (`lib/portraitGeometry.ts`) + the art's own LED eyes, blinking via `lib/portraitEyes.ts`. Settings: `portrait` in `config/character.ts` |
| Code-modelled robot (fallback, `variant: 'procedural'`) | `character/ProceduralRobot.tsx` + `lib/robotGeometry.ts` |
| Concentric rings, cells light up toward the cursor | `background/RadarRings.tsx` → `lib/radar.ts` (2D canvas, rAF) |
| CREATIVE / STUDIO smoky distortion | `title/DistortedTitle.tsx`: metal / neon-outline / glow layers, cursor-trail CSS masks, SVG `feTurbulence` + `feDisplacementMap` |
| Expanding isometric stack nav | `hud/StackNavigator.tsx` (GSAP), synced with `hud/BottomNav.tsx` via `features/navigation` |
| Audio waveform toggle | `features/audio` (synth drone by default, or your file) |
| Scroll cue, badge chevrons, mist | `styles/hero.css` (transform/opacity keyframes) |
| `000%` / `SCROLL 00000 / 75438` | `hud/ScrollTelemetry.tsx`: wheel / touch / arrow keys drive a virtual scroll value |

All loops pause while the splash covers the page. Mist, chevrons and rings honour `prefers-reduced-motion`.

### Dropping in your own assets

- **Logo:** `art/mnk-logo-source.webp` → `python3 scripts/build_logo.py` writes the transparent
  `public/brand/mnk-logo.png` (top-left mark) and `src/app/icon.png` (browser tab icon). The wordmark
  text next to it is `brand` in `src/features/hero/config/content.ts`.
- **Character artwork:** the hero shows `art/character-bust.webp` (transparent cut-out). To change it,
  replace that file and run `python3 scripts/build_portrait.py` (needs `pip install pillow numpy`). It
  writes the head / body / eye layers to `public/character/` and their pixel geometry to
  `src/features/hero/config/portrait.ts`. If the pose changes, adjust `HEAD_OUTLINE` / `HELMET` at the
  top of the script first. `art/character-full.webp` is the full-body art, kept for future sections.
- **3D character (.glb):** put it in `public/models/` and set `modelUrl` in
  `src/features/hero/config/character.ts`. Also set `headNodeName` (rotates to follow the cursor) and
  `eyeMeshNames` (these get the animated LED texture). Adjust `modelScale` / `modelPosition` to frame it.
- **Ambient audio:** put a loopable file in `public/audio/` and set `src` in `src/features/audio/config.ts`.
  Without one, a soft drone is synthesized with the Web Audio API.
- **Sections:** edit `src/features/navigation/config/sections.ts`. The bottom bar, the stack, and the
  `01 / 05` counter all follow it.

## Splash: usage

It's already wired in `src/app/layout.tsx`:

```tsx
<SplashProvider frequency="always">{children}</SplashProvider>   // or "session": once per tab
```

- The page underneath is `inert` while the intro plays.
- `useSplash()` → `{ isPlaying, replay }` from any client component.
- `<ReplaySplashButton />` can go inside server components.

`SplashProvider` passes these props through to `SplashScreen`: `words`, `prompt`, `command`, `title`, `ctaLabel`,
`showSkip`, `autoCompleteAfter` (ms), and `onComplete` (e.g. analytics).
Exit: **Enter Site →**, **Skip**, `Esc`, or `Enter` once the CTA shows.
It honours `prefers-reduced-motion` by jumping straight to a still globe.

## Splash: tweaking (`src/features/splash/config/`)

| File | What |
| --- | --- |
| `content.ts` | **`DEVELOPER_WORDS`** (globe phrases), terminal prompt/command/title, CTA label |
| `theme.ts` | rig/terminal colours, globe palette (ocean blue · land green · desert orange) |
| `timeline.ts` | every stage timing in ms |
| `globe.ts` | globe size, rotation speed, reveal duration, font sizes |
| `scene.ts` | SVG geometry of the monitor glass (keep in sync if you redraw the rig) |

If you pass `words` inline, define the array outside the component (module scope) so the globe
doesn't re-layout on every render.
