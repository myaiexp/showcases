// Plain geometry: Path commands to polylines and evenly spaced points
import type { PathCommand } from 'opentype.js';

export type Pt = [number, number];

/**
 * Flattens path commands into one polyline per contour, `steps` segments per curve. Works on
 * any opentype.js command list: getPath results (pixels) or glyph.path (font units).
 */
export function contours(commands: PathCommand[], steps = 8): Pt[][] {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  let x = 0;
  let y = 0;
  for (const c of commands) {
    if (c.type === 'M') {
      if (cur.length > 1) out.push(cur);
      cur = [[c.x, c.y]];
      x = c.x;
      y = c.y;
    } else if (c.type === 'L') {
      cur.push([c.x, c.y]);
      x = c.x;
      y = c.y;
    } else if (c.type === 'Q') {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        cur.push([u * u * x + 2 * u * t * c.x1 + t * t * c.x, u * u * y + 2 * u * t * c.y1 + t * t * c.y]);
      }
      x = c.x;
      y = c.y;
    } else if (c.type === 'C') {
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const u = 1 - t;
        cur.push([
          u * u * u * x + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x,
          u * u * u * y + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y,
        ]);
      }
      x = c.x;
      y = c.y;
    } else if (cur.length > 1) {
      cur.push(cur[0]!);
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length > 1) out.push(cur);
  return out;
}

/** `n` points spaced evenly along all the polylines together, by arc length. */
export function resample(lines: Pt[][], n: number): Pt[] {
  const segs: [Pt, Pt, number][] = [];
  let total = 0;
  for (const line of lines) {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1]!;
      const b = line[i]!;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push([a, b, len]);
      total += len;
    }
  }
  const out: Pt[] = [];
  if (!segs.length) return Array.from({ length: n }, () => [0, 0] as Pt);
  let si = 0;
  let acc = 0;
  for (let k = 0; k < n; k++) {
    const d = (k / n) * total;
    while (si < segs.length - 1 && acc + segs[si]![2] < d) acc += segs[si++]![2];
    const [a, b, len] = segs[si]!;
    const t = len ? Math.min(1, (d - acc) / len) : 0;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
}
