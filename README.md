# Portfolio: Nihal | Developer

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4.

Opens with an animated intro: line-art desktop → CRT power-on → "Opening..." + camera zoom →
terminal types `hello world` → rotating typographic globe of the stack → **Enter Site →**.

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
├─ app/                      # Routes only (thin)
│  ├─ layout.tsx             # fonts, metadata, <SplashProvider>
│  ├─ page.tsx               # composes feature sections
│  └─ globals.css            # Tailwind + design tokens (@theme)
├─ config/
│  └─ site.ts                # site name, title, description, theme colour
├─ features/
│  ├─ splash/
│  │  ├─ index.ts            # ← public API (import only from '@/features/splash')
│  │  ├─ config/             # content.ts · theme.ts · timeline.ts · globe.ts · scene.ts
│  │  ├─ components/         # SplashProvider, SplashScreen, DesktopScene, DesktopRig,
│  │  │                      # MonitorScreen, TerminalWindow, WordGlobe, SplashControls,
│  │  │                      # ReplaySplashButton
│  │  ├─ hooks/              # useSplashTimeline, useTypewriter, useCameraZoom, useSplashKeyboard
│  │  ├─ lib/                # pure TS, no React: zoom.ts, globe/{layout,colors,render}.ts
│  │  └─ styles/splash.css   # keyframes (CRT power-on, cursor blink, scanlines)
│  └─ home/                  # landing sections (Hero, ...), add more features alongside
├─ hooks/                    # shared hooks (usePrefersReducedMotion, useBodyScrollLock)
└─ lib/                      # shared utilities (cn)
```

Conventions:
- **Server components by default.** Only interactive leaves are `'use client'` (the splash, the
  replay button). The page under the splash is server-rendered and static.
- **Features import each other only through `index.ts`.** Internals can change freely.
- **Logic that isn't React lives in `lib/`** (globe layout/colour/render, zoom maths), so it's
  reusable and unit-testable.
- **Config, not code, for tweaks.** Each feature has a `config/` folder.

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
