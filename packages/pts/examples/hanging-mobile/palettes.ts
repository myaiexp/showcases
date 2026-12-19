// The three colourways a mobile can wear: wall, wire and five shape colours each
import { Color } from 'pts';

export type PaletteId = 'primaries' | 'pastels' | 'mono';

export interface Swatch {
  fill: string;
  edge: string;
}

export interface Palette {
  id: PaletteId;
  label: string;
  /** Wall colour at the centre and at the corners. */
  wall: [string, string];
  /** Rods, wires and strings. */
  ink: string;
  /** The wall label's text. */
  caption: string;
  shadow: string;
  shapes: Swatch[];
}

const hex = (l: number, c: number, h: number): string => Color.oklch(l, c, h).toMode('rgb', true).hex;
/** A fill with an edge a little darker (or, on a dark wall, lighter) than itself. */
const swatch = (l: number, c: number, h: number, edge = -0.1): Swatch => ({ fill: hex(l, c, h), edge: hex(Math.min(1, Math.max(0, l + edge)), c, h) });

export const PALETTES: Palette[] = [
  {
    id: 'primaries',
    label: 'Primaries',
    wall: ['#f6eedb', '#e3d5b4'],
    ink: '#16130f',
    caption: 'rgba(58,48,32,0.75)',
    shadow: 'rgba(60,40,10,0.1)',
    shapes: [swatch(0.58, 0.21, 28), swatch(0.46, 0.16, 262), swatch(0.85, 0.17, 90), swatch(0.2, 0.01, 80, 0.08), swatch(0.97, 0.01, 90)],
  },
  {
    id: 'pastels',
    label: 'Pastels',
    wall: ['#f9f1ec', '#ecd9d1'],
    ink: '#85747e',
    caption: 'rgba(110,90,100,0.8)',
    shadow: 'rgba(120,70,90,0.1)',
    shapes: [swatch(0.89, 0.07, 165), swatch(0.87, 0.08, 45), swatch(0.8, 0.09, 300), swatch(0.93, 0.09, 100), swatch(0.85, 0.09, 8)],
  },
  {
    id: 'mono',
    label: 'Monochrome',
    wall: ['#24272f', '#0d0e12'],
    ink: '#dde0e8',
    caption: 'rgba(220,224,232,0.7)',
    shadow: 'rgba(0,0,0,0.3)',
    shapes: [swatch(0.96, 0.005, 260, -0.12), swatch(0.8, 0.01, 260, -0.12), swatch(0.62, 0.015, 260, -0.12), swatch(0.45, 0.02, 260, 0.1), swatch(0.32, 0.02, 260, 0.14)],
  },
];

export const paletteOf = (id: PaletteId): Palette => PALETTES.find((p) => p.id === id)!;
