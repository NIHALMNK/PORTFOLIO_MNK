/**
 * Site sections. The bottom nav bar, the 3D stack navigator and the HUD
 * counters ("01 / 05", "RF // +25.0 M") all read from this list, so adding
 * a page here adds it everywhere.
 */
export type SectionGlyph = 'aperture' | 'orbit' | 'dial' | 'dashed' | 'dome';

export type Section = {
  id: string;
  label: string;
  /** Telemetry string shown in the HUD for this section. */
  rf: string;
  /** Ornament drawn on this section's layer in the stack navigator. */
  glyph: SectionGlyph;
};

export const SECTIONS: readonly Section[] = [
  { id: 'home', label: 'HOME', rf: '+25.0 M', glyph: 'aperture' },
  { id: 'about', label: 'ABOUT', rf: '+19.6 M', glyph: 'orbit' },
  { id: 'work', label: 'WORK', rf: '+14.0 M', glyph: 'dial' },
  { id: 'playground', label: 'PLAYGROUND', rf: '+08.9 M', glyph: 'dashed' },
  { id: 'contact', label: 'CONTACT', rf: '+00.0 M', glyph: 'dome' },
];

export const pad2 = (n: number) => String(n).padStart(2, '0');
