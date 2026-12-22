// Gravel Rally forest: seeded tree spots clear of the road
import { seeded } from '@/random.ts';
import { LIMIT, nearest, type Near, type Track } from './track.ts';

export interface Tree {
  x: number;
  y: number;
  /** Which canopy sprite, 0..variants-1. */
  kind: number;
}

/** How far past the track's bounding box the forest reaches. */
export const FOREST_PAD = 640;
const CELL = 58;

/** The world rectangle the road, its verge and the forest cover. */
export function worldRect(t: Track): { x: number; y: number; width: number; height: number } {
  const pad = LIMIT + 40;
  const { minX, minY, maxX, maxY } = t.bounds;
  return { x: minX - pad, y: minY - pad, width: maxX - minX + pad * 2, height: maxY - minY + pad * 2 };
}

/** Trees on a jittered grid around the stage; none inside the wall (LIMIT) plus the canopy's reach. */
export function treeSpots(t: Track, seed: number, variants: number): Tree[] {
  const r = seeded(seed * 977 + 3);
  const w = worldRect(t);
  const x0 = w.x - FOREST_PAD;
  const y0 = w.y - FOREST_PAD;
  const cols = Math.ceil((w.width + FOREST_PAD * 2) / CELL);
  const rows = Math.ceil((w.height + FOREST_PAD * 2) / CELL);
  const out: Tree[] = [];
  const near: Near = { s: 0, x: 0, y: 0, a: 0, k: 0, off: 0 };
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = x0 + (i + 0.15 + r() * 0.7) * CELL;
      const y = y0 + (j + 0.15 + r() * 0.7) * CELL;
      const kind = Math.floor(r() * variants);
      const skip = r() < 0.12;
      // A cheap box test first: most cells are far from the road.
      const { minX, minY, maxX, maxY } = t.bounds;
      const far = x < minX - 400 || x > maxX + 400 || y < minY - 400 || y > maxY + 400;
      if (skip || (!far && Math.abs(nearest(t, x, y, near).off) < LIMIT + 22)) continue;
      out.push({ x, y, kind });
    }
  }
  return out;
}
