// Palette Lab model: pixels of the HCL hue-chroma disc at one lightness
import * as d3 from 'd3';
import { CMAX } from './scale.ts';

/** Largest bitmap side, so a big canvas at 2x pixel ratio stays cheap. */
export const MAX_SIDE = 360;

/** RGBA pixels: hue is the angle (counter-clockwise from the right), chroma the radius. `bg` shows through where the colour cannot be displayed. */
export function discPixels(l: number, size: number, bg: readonly [number, number, number]): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(size * size * 4);
  const half = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - half) / half;
      const dy = (y + 0.5 - half) / half;
      const r = Math.hypot(dx, dy);
      if (r > 1.03) continue;
      const hue = (Math.atan2(-dy, dx) * 180) / Math.PI;
      const color = d3.hcl(hue < 0 ? hue + 360 : hue, r * CMAX, l);
      const ok = color.displayable();
      const rgb = color.rgb();
      // Out of gamut: the clamped colour at a fifth strength, with a faint diagonal hatch.
      const k = ok ? 1 : (x + y) % 4 === 0 ? 0.36 : 0.2;
      const px = (y * size + x) * 4;
      out[px] = bg[0] + (rgb.r - bg[0]) * k;
      out[px + 1] = bg[1] + (rgb.g - bg[1]) * k;
      out[px + 2] = bg[2] + (rgb.b - bg[2]) * k;
      out[px + 3] = 255;
    }
  }
  return out;
}
