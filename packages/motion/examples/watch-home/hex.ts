// Pure maths for the watch's hexagonal bubble field: cell positions, the fisheye lens, the nearest cell
import { clamp, distance2D } from 'motion';

export interface Cell {
  /** Index in reading order: the centre, then ring 1 from the east, counter-clockwise, then ring 2 ... */
  i: number;
  ring: number;
  /** Position in units of the bubble spacing, with the centre cell at 0, 0. */
  x: number;
  y: number;
}

export const ZOOM_MIN = 0.7;
export const ZOOM_MAX = 1.6;

const SQRT3_2 = Math.sqrt(3) / 2;

/** A hexagonal patch of cells: 1, 7, 19, 37 ... for 0, 1, 2, 3 rings. Rows are pointy-top. */
export function hexCells(rings = 3): Cell[] {
  const cells: Cell[] = [];
  for (let q = -rings; q <= rings; q++) {
    for (let r = -rings; r <= rings; r++) {
      const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r));
      if (ring > rings) continue;
      cells.push({ i: 0, ring, x: q + r / 2, y: r * SQRT3_2 });
    }
  }
  // Rings outwards, and within a ring counter-clockwise from the east (y is down, so negate it).
  const angle = (c: Cell): number => (Math.atan2(-c.y, c.x) + 2 * Math.PI) % (2 * Math.PI);
  cells.sort((a, b) => a.ring - b.ring || angle(a) - angle(b));
  cells.forEach((c, i) => (c.i = i));
  return cells;
}

const smooth = (a: number, b: number, v: number): number => {
  const t = clamp(0, 1, (v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Bubble scale at `d` pixels from the face's centre: swollen in the middle, a pinhead at the rim. */
export function lensScale(d: number, radius: number): number {
  return 0.1 + 1.12 * (1 - smooth(0.12, 1.02, d / radius));
}

/** Bubble opacity at `d` pixels from the face's centre. */
export function lensOpacity(d: number, radius: number): number {
  return 1 - 0.94 * smooth(0.5, 1.08, d / radius);
}

/** Where a cell sits relative to the face's centre, given the field's offset and zoom. */
export function cellOffset(c: Cell, spacing: number, zoom: number, fx: number, fy: number): { x: number; y: number } {
  return { x: c.x * spacing * zoom + fx, y: c.y * spacing * zoom + fy };
}

const ORIGIN = { x: 0, y: 0 };

/** A cell's distance from the face's centre. */
export function cellDistance(c: Cell, spacing: number, zoom: number, fx: number, fy: number): number {
  return distance2D(cellOffset(c, spacing, zoom, fx, fy), ORIGIN);
}

/** The cell closest to the face's centre. */
export function nearestCell(cells: readonly Cell[], spacing: number, zoom: number, fx: number, fy: number): number {
  let best = 0;
  let bestD = Infinity;
  for (const c of cells) {
    const d = cellDistance(c, spacing, zoom, fx, fy);
    if (d < bestD) {
      bestD = d;
      best = c.i;
    }
  }
  return best;
}

export function clampZoom(z: number): number {
  return clamp(ZOOM_MIN, ZOOM_MAX, z);
}

/** The crown turned `dy` pixels (up is positive) or `wheel` delta (down is positive) changes the zoom. */
export function zoomFromCrown(zoom: number, input: { dragDy?: number; wheelDy?: number }): number {
  return clampZoom(zoom - (input.dragDy ?? 0) * 0.006 - (input.wheelDy ?? 0) * 0.0016);
}

/** A timer dial's angle (degrees clockwise from the top, 0-360) as whole minutes 0-60. */
export function minutesFromAngle(deg: number): number {
  return Math.round((((deg % 360) + 360) % 360) / 6) % 60;
}

/** The pointer's angle around the dial centre, degrees clockwise from the top. */
export function angleAround(cx: number, cy: number, px: number, py: number): number {
  return (((Math.atan2(px - cx, -(py - cy)) * 180) / Math.PI) + 360) % 360;
}

/** Seconds as m:ss. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds - 1e-6));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
