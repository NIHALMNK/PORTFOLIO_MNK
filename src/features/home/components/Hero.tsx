import { ReplaySplashButton } from '@/features/splash';
import { siteConfig } from '@/config/site';

/** Placeholder landing hero (server component). Replace with your real sections. */
export function Hero() {
  return (
    <section className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="font-mono text-sm text-matrix">nihal@dev:~$ whoami</p>
      <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl">
        Nihal <span className="text-matrix">|</span> Developer
      </h1>
      <p className="max-w-md text-white/60">{siteConfig.description}</p>
      <ReplaySplashButton />
    </section>
  );
}
