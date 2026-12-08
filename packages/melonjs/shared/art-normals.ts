// A bumpy coin-studded slab and its normal map, painted in code (sample data)
import { makeCanvas } from './art-props.ts';

const BUMPS: [number, number, number][] = [
  [0.25, 0.3, 0.16],
  [0.72, 0.28, 0.2],
  [0.3, 0.72, 0.19],
  [0.74, 0.74, 0.15],
  [0.5, 0.5, 0.1],
];

/** Height 0..1 at (u, v): round domes on a flat slab. */
function height(u: number, v: number): number {
  let h = 0;
  for (const [cx, cy, r] of BUMPS) {
    const d = Math.hypot(u - cx, v - cy) / r;
    if (d < 1) h = Math.max(h, Math.sqrt(1 - d * d));
  }
  return h;
}

/** The colour image: warm stone slab with the domes in a lighter tone. */
export function paintBumpColor(size: number): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(size, size);
  const img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const h = height(x / size, y / size);
      const i = (y * size + x) * 4;
      img.data[i] = 150 + h * 70;
      img.data[i + 1] = 120 + h * 60;
      img.data[i + 2] = 95 + h * 50;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return canvas;
}

/**
 * The matching tangent-space normal map. Alpha stays 255, so the whole slab is "fully
 * reflective" when shininess is set: a canvas cannot keep directions under a low alpha.
 */
export function paintBumpNormals(size: number, strength = 3): HTMLCanvasElement {
  const [canvas, g] = makeCanvas(size, size);
  const img = g.createImageData(size, size);
  const e = 1 / size;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const dx = (height(u + e, v) - height(u - e, v)) * strength;
      const dy = (height(u, v + e) - height(u, v - e)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((-dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return canvas;
}
