// The island: a seeded, noisy coastline of about fifty points, its smoothed twin, and a river
import paper from 'paper';
import { seeded } from '@/random.ts';
import { placeName, type Rand } from './seed.ts';

export const SCENE_W = 640;
export const SCENE_H = 520;
export const CENTER = new paper.Point(SCENE_W / 2, SCENE_H / 2);
const TAU = Math.PI * 2;

export interface Island {
  seed: number;
  /** The coarse polygon (not in the project): every offset is computed from this. */
  coarse: paper.Path;
  /** The coarse polygon smoothed: what the land is drawn with and routes are tested against. */
  coast: paper.Path;
  /** Source to mouth, smoothed; null when no long enough river fits. */
  river: paper.Path | null;
  name: string;
  riverName: string;
  rand: Rand;
}

function coastline(rand: Rand): paper.Path {
  const count = 34 + Math.floor(rand() * 12);
  const waves = [2, 3, 4, 5, 7].map((k) => ({ k, amp: (0.22 / k ** 0.6) * (0.5 + rand()), phase: rand() * TAU }));
  const stretch = 1.25 + rand() * 0.35;
  const tilt = (rand() - 0.5) * 0.7;
  const points: paper.Point[] = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * TAU;
    let r = 1;
    for (const w of waves) r += w.amp * Math.sin(w.k * t + w.phase);
    r = Math.max(0.35, r * (1 + (rand() - 0.5) * 0.1));
    points.push(new paper.Point(Math.cos(t) * r * stretch, Math.sin(t) * r).rotate((tilt * 180) / Math.PI, new paper.Point(0, 0)));
  }
  const poly = new paper.Path({ segments: points, closed: true, insert: false });
  // Fit the island into the middle of the chart, whatever the noise did to its size.
  poly.scale(1 / Math.max(poly.bounds.width / 330, poly.bounds.height / 236));
  poly.position = CENTER.clone();
  return poly;
}

/** The longest straight run from a point inland to the coast, with a meander along it. */
function river(coast: paper.Path, rand: Rand): paper.Path | null {
  let best: { start: paper.Point; dir: paper.Point; length: number } | null = null;
  for (let k = 0; k < 10; k++) {
    const start = CENTER.add(new paper.Point((rand() - 0.5) * 70, (rand() - 0.5) * 40));
    if (!coast.contains(start)) continue;
    const angle = rand() * TAU;
    const dir = new paper.Point(Math.cos(angle), Math.sin(angle));
    const ray = new paper.Path.Line({ from: start, to: start.add(dir.multiply(500)), insert: false });
    const hits = ray.getIntersections(coast);
    if (!hits.length) continue;
    const length = Math.min(...hits.map((h) => h.offset));
    if (!best || length > best.length) best = { start, dir, length };
  }
  if (!best || best.length < 105) return null;
  const { start, dir, length } = best;
  const side = new paper.Point(-dir.y, dir.x);
  const phase = rand() * TAU;
  const swing = 10 + rand() * 9;
  const path = new paper.Path({ insert: false });
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    path.add(start.add(dir.multiply(length * t)).add(side.multiply(Math.sin(t * 7 + phase) * swing * (1 - t))));
  }
  path.smooth({ type: 'catmull-rom' });
  return path;
}

export function generateIsland(seed: number): Island {
  const rand = seeded(seed);
  const coarse = coastline(rand);
  const coast = coarse.clone({ insert: false });
  coast.smooth({ type: 'catmull-rom', factor: 0.5 });
  const name = placeName(rand);
  return { seed, coarse, coast, river: river(coast, rand), name, riverName: `R. ${placeName(rand)}`, rand };
}
