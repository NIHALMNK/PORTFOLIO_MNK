'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useSplash } from '@/features/splash';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { HERO_CONTENT } from '../config';
import { Atmosphere } from './background/Atmosphere';
import { RadarRings } from './background/RadarRings';
import { Character } from './character/Character';
import { BottomNav } from './hud/BottomNav';
import { CornerFrame } from './hud/CornerFrame';
import { ScrollCue } from './hud/ScrollCue';
import { ScrollTelemetry } from './hud/ScrollTelemetry';
import { SectionReadout } from './hud/SectionReadout';
import { SideBadges } from './hud/SideBadges';
import { StackNavigator } from './hud/StackNavigator';
import { TopBar } from './hud/TopBar';
import { DistortedTitle } from './title/DistortedTitle';
import '../styles/hero.css';

gsap.registerPlugin(useGSAP);

/**
 * Full-viewport HUD hero. Depth order (back → front):
 *   rings · mist · CREATIVE · 3D character · front mist · STUDIO · HUD
 * Animation loops are paused while the splash screen covers the page, and an
 * intro timeline plays once it's gone.
 */
export function HeroSection() {
  const { isPlaying } = useSplash();
  const active = !isPlaying;
  const reducedMotion = usePrefersReducedMotion();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!active || reducedMotion) return;
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .from('[data-intro="rings"]', { autoAlpha: 0, scale: 0.86, duration: 1.6 }, 0)
        .from('[data-intro="character"]', { autoAlpha: 0, y: 60, duration: 1.4 }, 0.15)
        .from('[data-intro="title-top"]', { autoAlpha: 0, y: -50, scale: 1.06, duration: 1.2 }, 0.25)
        .from('[data-intro="title-bottom"]', { autoAlpha: 0, y: 50, scale: 1.06, duration: 1.2 }, 0.35)
        .from('[data-intro-hud]', { autoAlpha: 0, y: 12, duration: 0.8, stagger: 0.06, ease: 'power3.out' }, 0.6);
    },
    { scope: root, dependencies: [active, reducedMotion] },
  );

  return (
    <section ref={root} className="relative h-dvh w-full overflow-hidden bg-void" aria-labelledby="hero-heading">
      <h1 id="hero-heading" className="sr-only">
        {HERO_CONTENT.brand}: {HERO_CONTENT.titleTop} {HERO_CONTENT.titleBottom}. {HERO_CONTENT.leftBadge}.
      </h1>

      {/* 1. background rings + atmosphere */}
      <div data-intro="rings" className="absolute inset-0 z-0">
        <div className="hero-core-glow absolute top-[47%] left-1/2 size-[85vmin] -translate-1/2 rounded-full" />
        <RadarRings active={active} />
      </div>
      <div className="absolute inset-0 z-[1]">
        <Atmosphere />
      </div>

      {/* 2. CREATIVE (behind the head) */}
      <div data-intro="title-top" className="absolute inset-x-0 top-[11%] z-10 flex justify-center sm:top-[10.5%]">
        <DistortedTitle text={HERO_CONTENT.titleTop} className="hero-title" active={active} />
      </div>

      {/* 3. character */}
      <div data-intro="character" className="absolute inset-0 z-20">
        <Character active={active} />
      </div>
      <div className="absolute inset-0 z-[25]">
        <Atmosphere layer="front" />
      </div>

      {/* 2b. STUDIO (in front of the body) */}
      <div data-intro="title-bottom" className="absolute inset-x-0 bottom-[17%] z-30 flex justify-center sm:bottom-[15%]">
        <DistortedTitle text={HERO_CONTENT.titleBottom} className="hero-title" active={active} />
      </div>
      <div data-intro-hud className="absolute bottom-[10.5%] left-1/2 z-30 -translate-x-1/2">
        <ScrollCue />
      </div>

      {/* 4. HUD chrome */}
      <div className="pointer-events-none absolute inset-0 z-40">
        <CornerFrame />
        <TopBar />
        <SideBadges />

        <div data-intro-hud className="absolute bottom-7 left-6 sm:bottom-9 sm:left-10">
          <ScrollTelemetry />
        </div>

        <div data-intro-hud className="group/stack pointer-events-auto absolute right-5 bottom-7 flex items-end gap-3 sm:right-9 sm:bottom-9 sm:gap-4">
          {/* the readout fades out while the stack is expanded (its labels take this space) */}
          <div className="hidden transition-opacity duration-300 group-has-[[data-open=true]]/stack:opacity-0 sm:block">
            <SectionReadout />
          </div>
          <StackNavigator className="-ml-5 origin-bottom-right scale-[0.72] sm:scale-[0.78]" />
        </div>

        <div data-intro-hud className="pointer-events-auto absolute bottom-3 left-1/2 hidden -translate-x-1/2 md:block">
          <BottomNav />
        </div>
      </div>
    </section>
  );
}
