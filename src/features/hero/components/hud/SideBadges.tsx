import { HERO_CONTENT } from '../../config';
import { ChamferPanel } from './ChamferPanel';

/** Mid-left "IDEA // DESIGN // DEVELOP >>>" and mid-right "TURN IDEAS INTO REALITY". */
export function SideBadges() {
  return (
    <>
      <div data-intro-hud className="absolute top-[47%] left-[3.5%] hidden -translate-y-1/2 lg:block">
        <ChamferPanel cut={10} innerClassName="flex items-center gap-3 py-2 pr-4 pl-5">
          <span className="font-mono text-[10px] tracking-[0.18em] whitespace-nowrap text-white/85 xl:text-[11px]">
            {HERO_CONTENT.leftBadge}
          </span>
          <span className="flex text-neon" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <svg key={i} viewBox="0 0 10 14" className="hero-badge-chevron -ml-0.5 h-3 w-2.5" style={{ animationDelay: `${i * 0.15}s` }}>
                <path d="M1 1l7 6-7 6" fill="none" stroke="currentColor" strokeWidth={2.6} />
              </svg>
            ))}
          </span>
        </ChamferPanel>
      </div>

      <div data-intro-hud className="absolute top-[47%] right-[3.5%] hidden -translate-y-1/2 lg:block">
        <div className="relative px-5 py-2.5">
          {/* minimal chamfered bracket frame */}
          <svg className="absolute inset-0 size-full" preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M0 0h88l12 14v86" fill="none" stroke="var(--color-neon)" strokeOpacity={0.35} vectorEffect="non-scaling-stroke" />
            <path d="M0 100h70" stroke="var(--color-neon)" strokeOpacity={0.7} vectorEffect="non-scaling-stroke" />
          </svg>
          <p className="font-mono text-[10px] leading-relaxed tracking-[0.4em] text-white/85 xl:text-[11px]">
            {HERO_CONTENT.rightBadge.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>
      </div>
    </>
  );
}
