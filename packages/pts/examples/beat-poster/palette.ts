// Poster palettes: four Oklch colours per hue, and the hue each phrase steps to
import { Color } from 'pts';

export interface Palette {
  field: string;
  strong: string;
  ink: string;
  pop: string;
}

/** Hues in degrees, ordered so neighbouring phrases contrast: vermilion, cobalt, acid, magenta, amber, teal. */
export const HUES = [38, 262, 128, 345, 85, 196];

const hex = (l: number, c: number, h: number): string => Color.oklch(l, c, ((h % 360) + 360) % 360).toMode('rgb', true).hex;

/** One strong hue with its tinted paper, near-black ink and a complementary pop. */
export function paletteFor(hue: number): Palette {
  return {
    field: hex(0.94, 0.035, hue),
    strong: hex(0.6, 0.23, hue),
    ink: hex(0.19, 0.05, hue + 20),
    pop: hex(0.84, 0.17, hue + 150),
  };
}

/** Shortest-way blend of two hue angles. */
export function lerpHue(a: number, b: number, t: number): number {
  const d = ((((b - a) % 360) + 540) % 360) - 180;
  return a + d * t;
}

/** Fill and text colours for the cell of a given rank: the same pairing wherever the cell moves. */
export function pairFor(p: Palette, rank: number): { fill: string; text: string } {
  const pairs: [string, string][] = [
    [p.strong, p.field],
    [p.ink, p.pop],
    [p.pop, p.ink],
    [p.field, p.strong],
    [p.ink, p.field],
    [p.strong, p.ink],
    [p.field, p.ink],
    [p.pop, p.ink],
    [p.ink, p.strong],
  ];
  const [fill, text] = pairs[rank % pairs.length]!;
  return { fill, text };
}
