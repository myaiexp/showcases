// Particle Type: the word list, transition styles and palettes
export const WORDS = ['MOTION', 'TIMELINE', 'STAGGER', 'EASE', 'FLIP', 'GSAP'];

export const STYLES = ['sweep', 'bloom', 'rain', 'shatter'] as const;
export type StyleId = (typeof STYLES)[number];
export const STYLE_LABELS: Record<StyleId, string> = { sweep: 'Sweep', bloom: 'Bloom', rain: 'Rain', shatter: 'Shatter' };

export interface Palette {
  name: string;
  a: number; // tint at the left of the word
  b: number; // tint at the right
  hue: number; // the container's colour-matrix filter, tweened through PixiPlugin
  saturation: number;
  brightness: number;
}

export const PALETTES: Palette[] = [
  { name: 'Ember', a: 0xff4d2e, b: 0xffc23d, hue: 0, saturation: 1.15, brightness: 1.05 },
  { name: 'Aurora', a: 0x2ef2b0, b: 0x4a7dff, hue: -8, saturation: 1.2, brightness: 1 },
  { name: 'Orchid', a: 0xff5fd0, b: 0x8f5bff, hue: 14, saturation: 1.1, brightness: 1.05 },
  { name: 'Frost', a: 0xa8dcff, b: 0xffffff, hue: 0, saturation: 0.7, brightness: 1.15 },
];

export const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

/** Linear blend of two 0xRRGGBB colours. */
export function mix(a: number, b: number, t: number): number {
  const ch = (s: number): number => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
