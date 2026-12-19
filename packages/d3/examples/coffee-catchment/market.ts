// The market: a seeded city, each shop's catchment, best responses on a grid
import * as d3 from 'd3';

export type Shop = [number, number];

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** The river's centre line at t in 0..1, in the unit square (the riverside strip follows it). */
export function riverAt(t: number): [number, number] {
  return [0.04 + 0.92 * t, 0.82 - 0.5 * t + 0.07 * Math.sin(5.2 * t)];
}

interface Blob {
  x: number;
  y: number;
  sd: number;
  weight: number;
}

const BLOBS: Blob[] = [
  { x: 0.5, y: 0.47, sd: 0.085, weight: 0.36 },
  { x: 0.2, y: 0.24, sd: 0.07, weight: 0.17 },
  { x: 0.8, y: 0.8, sd: 0.075, weight: 0.17 },
];
const STRIP = 0.22;

/** `n` residents as flat xy pairs in the unit square: a centre, two suburbs, a riverside strip, a few strays. */
export function residents(seed: number, n: number): Float64Array {
  const rand = d3.randomLcg(seed);
  const normal = d3.randomNormal.source(rand);
  const out = new Float64Array(n * 2);
  const pick = d3.scaleThreshold<number, number>()
    .domain([...d3.cumsum(BLOBS.map((b) => b.weight)), STRIP + d3.sum(BLOBS, (b) => b.weight)])
    .range([0, 1, 2, 3, 4]);
  for (let i = 0; i < n; i++) {
    const kind = pick(rand());
    let x = 0;
    let y = 0;
    for (let tries = 0; tries < 20; tries++) {
      if (kind < BLOBS.length) {
        const b = BLOBS[kind] as Blob;
        x = normal(b.x, b.sd)();
        y = normal(b.y, b.sd)();
      } else if (kind === BLOBS.length) {
        const [rx, ry] = riverAt(0.06 + 0.88 * rand());
        const bank = rand() < 0.5 ? -1 : 1;
        x = rx + normal(0, 0.012)();
        y = ry + bank * (0.03 + Math.abs(normal(0, 0.03)()));
      } else {
        x = rand();
        y = rand();
      }
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) break;
      x = clamp01(x);
      y = clamp01(y);
    }
    out[2 * i] = x;
    out[2 * i + 1] = y;
  }
  return out;
}

/** The population's centre of mass. */
export function centroid(res: Float64Array): Shop {
  let sx = 0;
  let sy = 0;
  const n = res.length / 2;
  for (let i = 0; i < n; i++) {
    sx += res[2 * i] as number;
    sy += (res[2 * i + 1] as number);
  }
  return [sx / n, sy / n];
}

/** Residents won by each shop: every resident walks to the nearest one (`Delaunay.find`). */
export function shares(res: Float64Array, shops: Shop[]): number[] {
  const delaunay = d3.Delaunay.from(shops);
  const counts = new Array<number>(shops.length).fill(0);
  let hint = 0;
  for (let i = 0; i < res.length; i += 2) {
    hint = delaunay.find(res[i] as number, res[i + 1] as number, hint);
    counts[hint] = (counts[hint] as number) + 1;
  }
  return counts;
}

/** For each resident, the squared distance to the nearest shop other than `skip`. */
export function otherDistances2(res: Float64Array, shops: Shop[], skip: number): Float64Array {
  const n = res.length / 2;
  const out = new Float64Array(n).fill(Infinity);
  for (let i = 0; i < n; i++) {
    const x = res[2 * i] as number;
    const y = res[2 * i + 1] as number;
    for (let j = 0; j < shops.length; j++) {
      if (j === skip) continue;
      const s = shops[j] as Shop;
      const d = (s[0] - x) ** 2 + (s[1] - y) ** 2;
      if (d < (out[i] as number)) out[i] = d;
    }
  }
  return out;
}

/**
 * Adds to `out` (g × g, row-major, cell centres) the residents `from..to` who would pick a shop
 * at that cell over their nearest other shop (`d2`). Only cells within each resident's reach are visited.
 */
export function scoreGrid(res: Float64Array, d2: Float64Array, g: number, out: Float64Array, from = 0, to = d2.length): void {
  for (let i = from; i < to; i++) {
    const x = res[2 * i] as number;
    const y = res[2 * i + 1] as number;
    const d = d2[i] as number;
    const reach = Math.sqrt(d);
    const x0 = Math.max(0, Math.ceil((x - reach) * g - 0.5));
    const x1 = Math.min(g - 1, Math.floor((x + reach) * g - 0.5));
    const y0 = Math.max(0, Math.ceil((y - reach) * g - 0.5));
    const y1 = Math.min(g - 1, Math.floor((y + reach) * g - 0.5));
    for (let cy = y0; cy <= y1; cy++) {
      const dy = (cy + 0.5) / g - y;
      for (let cx = x0; cx <= x1; cx++) {
        const dx = (cx + 0.5) / g - x;
        if (dx * dx + dy * dy < d) out[cy * g + cx] = (out[cy * g + cx] as number) + 1;
      }
    }
  }
}

/** Index and centre of the best cell of a score grid (the first on ties). */
export function bestCell(scores: Float64Array, g: number): { at: Shop; score: number } {
  let best = 0;
  for (let k = 1; k < scores.length; k++) if ((scores[k] as number) > (scores[best] as number)) best = k;
  return { at: [((best % g) + 0.5) / g, (Math.floor(best / g) + 0.5) / g], score: scores[best] as number };
}

/** Shop `i`'s best spot on a g × g grid with the others fixed. It stays put unless a spot is strictly better. */
export function bestResponse(res: Float64Array, shops: Shop[], i: number, g = 40): Shop {
  const scores = new Float64Array(g * g);
  scoreGrid(res, otherDistances2(res, shops, i), g, scores);
  const best = bestCell(scores, g);
  const here = shares(res, shops)[i] as number;
  return best.score > here ? best.at : (shops[i] as Shop);
}

/** `count` shop positions scattered over the city, kept apart, the same for the same seed. */
export function scatter(seed: number, count: number): Shop[] {
  const rand = d3.randomLcg(seed);
  const out: Shop[] = [];
  let gap = 0.34;
  while (out.length < count) {
    let placed = false;
    for (let tries = 0; tries < 60 && !placed; tries++) {
      const p: Shop = [0.08 + 0.84 * rand(), 0.08 + 0.84 * rand()];
      if (out.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) >= gap)) {
        out.push(p);
        placed = true;
      }
    }
    if (!placed) gap *= 0.9;
  }
  return out;
}

/** Average distance from the shops to a point, in unit-square lengths. */
export function meanDistance(shops: Shop[], to: Shop): number {
  return d3.mean(shops, (s) => Math.hypot(s[0] - to[0], s[1] - to[1])) ?? 0;
}

/** Hotelling's pull: true when the shops have moved in to under 70% of their starting distance from the centre. */
export function bunched(startDistance: number, nowDistance: number): boolean {
  return startDistance > 0 && nowDistance <= 0.7 * startDistance;
}
