// Shape outlines in font units (y up) for the badge glyphs: circles, rings, stars
import * as opentype from 'opentype.js';

// A quarter circle as one cubic Bézier: control points at 0.5523 of the radius.
const K = 0.5523;

function addCircle(p: opentype.Path, cx: number, cy: number, r: number, clockwise: boolean): void {
  const k = r * K;
  const s = clockwise ? -1 : 1;
  p.moveTo(cx + r, cy);
  p.curveTo(cx + r, cy + s * k, cx + k, cy + s * r, cx, cy + s * r);
  p.curveTo(cx - k, cy + s * r, cx - r, cy + s * k, cx - r, cy);
  p.curveTo(cx - r, cy - s * k, cx - k, cy - s * r, cx, cy - s * r);
  p.curveTo(cx + k, cy - s * r, cx + r, cy - s * k, cx + r, cy);
  p.close();
}

export function circle(cx: number, cy: number, r: number): opentype.Path {
  const p = new opentype.Path();
  addCircle(p, cx, cy, r, false);
  return p;
}

/** A ring: the inner circle runs the other way, so the non-zero fill leaves it empty. */
export function ring(cx: number, cy: number, outer: number, inner: number): opentype.Path {
  const p = new opentype.Path();
  addCircle(p, cx, cy, outer, false);
  addCircle(p, cx, cy, inner, true);
  return p;
}

export function star(cx: number, cy: number, outer: number, inner: number, points: number): opentype.Path {
  const p = new opentype.Path();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = Math.PI / 2 + (i * Math.PI) / points;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.close();
  return p;
}
