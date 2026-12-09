// Morph geometry: pairs two glyphs' contours point for point so they can be blended
import { contours, resample, type Pt } from '../../shared/flatten.ts';
import type { PathCommand } from 'opentype.js';

const POINTS = 140;

/** A glyph outline as contours of POINTS points each, longest contour first. */
export function shape(commands: PathCommand[]): Pt[][] {
  return contours(commands, 10)
    .map((line) => resample([line], POINTS))
    .sort((a, b) => spread(b) - spread(a));
}

function spread(c: Pt[]): number {
  const xs = c.map((p) => p[0]);
  const ys = c.map((p) => p[1]);
  return Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys);
}

function centre(c: Pt[]): Pt {
  let x = 0;
  let y = 0;
  for (const p of c) {
    x += p[0];
    y += p[1];
  }
  return [x / c.length, y / c.length];
}

/**
 * Gives both shapes the same number of contours (a missing one is a point that grows out of
 * the other's centre) and turns each `to` contour so its points line up with `from`'s.
 */
export function pair(from: Pt[][], to: Pt[][]): [Pt[][], Pt[][]] {
  const n = Math.max(from.length, to.length);
  const a: Pt[][] = [];
  const b: Pt[][] = [];
  for (let i = 0; i < n; i++) {
    const fa = from[i] ?? Array.from({ length: POINTS }, () => centre(to[i]!));
    let tb = to[i] ?? Array.from({ length: POINTS }, () => centre(fa));
    tb = rotateToMatch(fa, tb);
    a.push(fa);
    b.push(tb);
  }
  return [a, b];
}

function rotateToMatch(a: Pt[], b: Pt[]): Pt[] {
  let best = 0;
  let bestCost = Infinity;
  for (let s = 0; s < POINTS; s += 2) {
    let cost = 0;
    for (let k = 0; k < POINTS; k += 7) {
      const p = a[k]!;
      const q = b[(k + s) % POINTS]!;
      cost += (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    }
    if (cost < bestCost) {
      bestCost = cost;
      best = s;
    }
  }
  return b.map((_, k) => b[(k + best) % POINTS]!);
}

/** Blends paired shapes at `t` (0 = from, 1 = to) into a canvas path. */
export function tracePair(c: CanvasRenderingContext2D, a: Pt[][], b: Pt[][], t: number): void {
  c.beginPath();
  a.forEach((ca, i) => {
    const cb = b[i]!;
    ca.forEach((p, k) => {
      const q = cb[k]!;
      const x = p[0] + (q[0] - p[0]) * t;
      const y = p[1] + (q[1] - p[1]) * t;
      if (k === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    });
    c.closePath();
  });
}
