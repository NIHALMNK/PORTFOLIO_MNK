import { useState } from 'react';
import SplashScreen from './components/SplashScreen';

/**
 * Demo wiring: show the splash first, then reveal the landing page when
 * `onComplete` fires. Replace <LandingPlaceholder /> with your real page.
 */
export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <LandingPlaceholder onReplay={() => setShowSplash(true)} />
    </>
  );
}

function LandingPlaceholder({ onReplay }: { onReplay: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#050a07] px-6 text-center">
      <p className="font-mono text-sm text-[#4ade80]">nihal@dev:~$ whoami</p>
      <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
        Nihal <span className="text-[#4ade80]">|</span> Developer
      </h1>
      <p className="max-w-md text-white/60">
        Your portfolio landing page goes here. The splash screen above called{' '}
        <code className="text-[#86efac]">onComplete</code> to reveal it.
      </p>
      <button
        onClick={onReplay}
        className="rounded-full border border-[#4ade80]/40 px-5 py-2 font-mono text-sm text-[#86efac] transition hover:bg-[#4ade80]/10"
      >
        ↺ Replay intro
      </button>
    </main>
  );
}
