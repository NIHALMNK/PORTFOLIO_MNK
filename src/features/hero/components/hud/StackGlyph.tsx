import type { SectionGlyph } from '@/features/navigation';

/** Ornament drawn on each isometric layer (viewBox 0 0 60 60). */
export function StackGlyph({ glyph }: { glyph: SectionGlyph }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2 } as const;
  switch (glyph) {
    case 'aperture':
      return (
        <g {...common}>
          <circle cx={30} cy={30} r={19} />
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <line
                key={i}
                x1={30 + Math.cos(a) * 19}
                y1={30 + Math.sin(a) * 19}
                x2={30 + Math.cos(a + 2.1) * 7}
                y2={30 + Math.sin(a + 2.1) * 7}
              />
            );
          })}
          <rect x={26} y={26} width={8} height={8} fill="currentColor" stroke="none" />
        </g>
      );
    case 'orbit':
      return (
        <g {...common}>
          <circle cx={30} cy={30} r={20} strokeDasharray="1 5" strokeWidth={3} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={28 + Math.cos(i * 1.57) * 20} y={28 + Math.sin(i * 1.57) * 20} width={4} height={4} fill="currentColor" stroke="none" />
          ))}
        </g>
      );
    case 'dial':
      return (
        <g {...common}>
          <circle cx={30} cy={30} r={20} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={30 + Math.cos(a) * 14} y1={30 + Math.sin(a) * 14} x2={30 + Math.cos(a) * 19} y2={30 + Math.sin(a) * 19} />;
          })}
          <circle cx={30} cy={30} r={5} strokeDasharray="2 2" />
        </g>
      );
    case 'dashed':
      return (
        <g {...common}>
          <circle cx={30} cy={30} r={20} strokeDasharray="8 5" strokeWidth={3} />
          <circle cx={30} cy={30} r={11} strokeOpacity={0.5} />
        </g>
      );
    case 'dome':
      return (
        <g {...common}>
          <circle cx={30} cy={30} r={20} strokeDasharray="1 4" />
          <circle cx={30} cy={30} r={13} />
          <circle cx={30} cy={30} r={6} />
        </g>
      );
  }
}
