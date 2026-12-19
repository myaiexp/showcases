// Hatching: parallel lines cut to a face (outer ring plus holes) with even-odd pairing, vertex hits merged
import { Line, Polygon, Pt } from 'pts';

/** A ring of points: Pts, or [x, y] pairs. */
export type Ring = ReadonlyArray<ArrayLike<number>>;
/** One pen stroke across a face: x1, y1, x2, y2. */
export type Seg = [number, number, number, number];

/** Crossings closer than this along the line are one crossing (a line through a vertex meets both edges). */
const MERGE = 2e-3;
/** Segments shorter than this leave no visible mark. */
const MIN_LEN = 0.8;

/**
 * Hatch lines at `angle` (radians), `spacing` apart, clipped to the face.
 *
 * A line that passes within a hair of a vertex is nudged off it first: at an exact vertex a line that only
 * touches a corner would otherwise count one crossing instead of two (or none) and flip the even-odd pairing
 * of everything after it. The merge handles what the nudge leaves, and a last midpoint test drops any
 * segment the pairing still got wrong, so a segment is never drawn outside the face or inside a hole.
 */
export function hatch(rings: readonly Ring[], angle: number, spacing: number, phase = 0): Seg[] {
  const out: Seg[] = [];
  if (spacing <= 0.2 || !rings.length) return out;
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  const nx = -uy;
  const ny = ux;

  // The face's extent across the lines (d) and along them (t), and every vertex's d.
  let dmin = Infinity;
  let dmax = -Infinity;
  let tmin = Infinity;
  let tmax = -Infinity;
  const vd: number[] = [];
  for (const ring of rings) {
    for (const p of ring) {
      const x = p[0]!;
      const y = p[1]!;
      const d = x * nx + y * ny;
      const t = x * ux + y * uy;
      vd.push(d);
      if (d < dmin) dmin = d;
      if (d > dmax) dmax = d;
      if (t < tmin) tmin = t;
      if (t > tmax) tmax = t;
    }
  }
  const tol = 0.02 * spacing + 0.02;

  for (let k = Math.ceil((dmin - phase) / spacing); ; k++) {
    let d = phase + k * spacing;
    if (d > dmax) break;
    for (let pass = 0; pass < 4; pass++) {
      const v = vd.find((q) => Math.abs(q - d) < tol);
      if (v === undefined) break;
      d = v + (d >= v ? 1 : -1) * tol * 1.5;
    }
    if (d <= dmin || d >= dmax) continue;

    const a = new Pt(nx * d + ux * (tmin - 1), ny * d + uy * (tmin - 1));
    const b = new Pt(nx * d + ux * (tmax + 1), ny * d + uy * (tmax + 1));
    const ts: number[] = [];
    for (const ring of rings) {
      const hits = Line.intersectPolygon2D([a, b], ring as Pt[]);
      if (hits) for (const h of hits) ts.push(h.x * ux + h.y * uy);
    }
    ts.sort((p, q) => p - q);
    const cross: number[] = [];
    for (const t of ts) if (!cross.length || t - cross[cross.length - 1]! > MERGE) cross.push(t);

    for (let i = 0; i + 1 < cross.length; i += 2) {
      const t0 = cross[i]!;
      const t1 = cross[i + 1]!;
      if (t1 - t0 < MIN_LEN) continue;
      const tm = (t0 + t1) / 2;
      if (!inside(rings, nx * d + ux * tm, ny * d + uy * tm)) continue;
      out.push([nx * d + ux * t0, ny * d + uy * t0, nx * d + ux * t1, ny * d + uy * t1]);
    }
  }
  return out;
}

/** Even-odd: inside the face when an odd number of its rings contain the point. */
export function inside(rings: readonly Ring[], x: number, y: number): boolean {
  let n = 0;
  for (const ring of rings) if (Polygon.hasIntersectPoint(ring as Pt[], [x, y])) n++;
  return n % 2 === 1;
}

export function segLength(s: Seg): number {
  return Math.hypot(s[2] - s[0], s[3] - s[1]);
}
