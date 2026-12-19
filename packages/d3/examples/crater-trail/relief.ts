// Relief: contour levels, hypsometric palette, index-line label spots
import * as d3 from 'd3';
import type { HeightGrid } from './terrain.ts';

export const MINOR = 5;
export const INDEX = 20;

export type Contour = d3.ContourMultiPolygon;

export interface LabelSpot {
  level: number;
  /** Contour space: the point's grid coordinate plus a half cell. */
  x: number;
  y: number;
}

/** Hypsometric tints from the lowest to the highest height of the grid: greens, browns, a pale summit. */
export function palette(v: HeightGrid): d3.ScaleSequential<string> {
  const [lo = 0, hi = 1] = d3.extent(Array.from(v.values));
  const stops = d3.piecewise(d3.interpolateRgb.gamma(2.2), [
    '#1d3b31',
    '#2f5d3d',
    '#5d7f3f',
    '#a3a456',
    '#b98e4e',
    '#8b5e3c',
    '#dcd0b8',
    '#f7f1e3',
  ]);
  return d3.scaleSequential(stops).domain([lo, hi]);
}

/** Every MINOR metres between the lowest and highest height. */
export function levels(v: HeightGrid): number[] {
  const [lo = 0, hi = 0] = d3.extent(Array.from(v.values));
  return d3.range(Math.floor(lo / MINOR) * MINOR + MINOR, hi, MINOR);
}

/** The grid's contours at each level, in grid units (point (i, j) of the grid sits at i + 0.5, j + 0.5). */
export function contoursOf(v: HeightGrid): Contour[] {
  return d3.contours().size([v.width, v.height]).thresholds(levels(v))(Array.from(v.values));
}

/**
 * One label spot for each index level: on the longest ring of that contour, at the point farthest
 * toward the south-east, so labels fall in a loose diagonal and rarely meet.
 */
export function labelSpots(contours: Contour[], width: number, height: number): LabelSpot[] {
  const spots: LabelSpot[] = [];
  for (const c of contours) {
    if (c.value % INDEX !== 0) continue;
    const rings = c.coordinates.flatMap((poly) => poly.slice(0, 1));
    const longest = d3.greatest(rings, (r) => r.length);
    if (!longest) continue;
    const inside = longest.filter((p) => (p[0] ?? 0) > 4 && (p[0] ?? 0) < width - 4 && (p[1] ?? 0) > 3 && (p[1] ?? 0) < height - 3);
    const best = d3.greatest(inside, (p) => (p[0] ?? 0) + (p[1] ?? 0) * 0.8);
    if (best) spots.push({ level: c.value, x: best[0] ?? 0, y: best[1] ?? 0 });
  }
  return spots;
}
