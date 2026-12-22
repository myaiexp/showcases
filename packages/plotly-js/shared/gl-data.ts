// Seeded random clouds for the WebGL vs SVG examples (the docs' gaussianRand, made repeatable)
import { seeded } from '@/random.ts';

export { seeded as rng };

/** The docs' gaussianRand: the mean of six uniform numbers, centred on 0 (roughly -0.5..0.5). */
export function gaussianRand(rand: () => number): number {
  let sum = 0;
  for (let i = 0; i < 6; i += 1) sum += rand();
  return sum / 6 - 0.5;
}

/** n gaussian points as two Float64Arrays, which Plotly accepts as typed-array data. */
export function cloud(n: number, seed = 1): { x: Float64Array; y: Float64Array } {
  const rand = seeded(seed);
  const x = new Float64Array(n);
  const y = new Float64Array(n);
  for (let i = 0; i < n; i += 1) {
    x[i] = gaussianRand(rand);
    y[i] = gaussianRand(rand);
  }
  return { x, y };
}
