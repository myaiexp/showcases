// Geometry: turns the 40 chained points into one tapered, filled outline plus a centre line
import { utils } from 'animejs';
import { POINTS, type Look } from './species.ts';

export interface Pt {
  x: number;
  y: number;
}

/** Scratch arrays reused every frame, so rendering allocates nothing but the path strings. */
export interface Frame {
  sx: Float64Array; // spine
  sy: Float64Array;
  lx: Float64Array; // left edge
  ly: Float64Array;
  rx: Float64Array; // right edge
  ry: Float64Array;
  half: Float64Array; // half-width per point, after the pulse bulge
}

export const makeFrame = (): Frame => {
  const f = () => new Float64Array(POINTS);
  return { sx: f(), sy: f(), lx: f(), ly: f(), rx: f(), ry: f(), half: f() };
};

const n1 = (v: number): string => (Math.round(v * 10) / 10).toString();

/** Smooth open curve through the points: quadratics whose control points are the data points. */
function curve(xs: ArrayLike<number>, ys: ArrayLike<number>, reverse: boolean, first: boolean): string {
  const n = POINTS;
  const at = (k: number) => (reverse ? n - 1 - k : k);
  let d = `${first ? 'M' : 'L'}${n1(xs[at(0)]!)} ${n1(ys[at(0)]!)}`;
  for (let k = 1; k < n - 1; k++) {
    const a = at(k);
    const b = at(k + 1);
    d += `Q${n1(xs[a]!)} ${n1(ys[a]!)} ${n1((xs[a]! + xs[b]!) / 2)} ${n1((ys[a]! + ys[b]!) / 2)}`;
  }
  return `${d}L${n1(xs[at(n - 1)]!)} ${n1(ys[at(n - 1)]!)}`;
}

/**
 * Fill the frame from the chain. `t` is seconds (drives the swim undulation), `scale` the
 * viewport scale, `glow[i]!` the pulse bulge 0..1 at point i.
 */
export function shape(pts: Pt[], glow: ArrayLike<{ v: number }>, look: Look, t: number, scale: number, f: Frame): void {
  const n = POINTS;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(n - 1, i + 1)]!;
    let tx = a.x - b.x;
    let ty = a.y - b.y;
    const m = Math.hypot(tx, ty) || 1;
    tx /= m;
    ty /= m;
    const u = i / look.len;
    // the swim wave travels head to tail and grows toward the tail
    const sway = Math.sin(t * 5.2 - i * 0.42) * look.wave * scale * Math.min(1, u * 1.6);
    const px = pts[i]!.x - ty * sway;
    const py = pts[i]!.y + tx * sway;
    const nose = 0.4 + 0.6 * Math.sqrt(Math.min(1, u / 0.1));
    const fall = u >= 1 ? 0 : Math.pow(1 - u, look.taper);
    const h = look.width * scale * nose * fall * (1 + 0.8 * glow[i]!.v);
    f.sx[i] = px;
    f.sy[i] = py;
    f.half[i] = h;
    f.lx[i] = px - ty * h;
    f.ly[i] = py + tx * h;
    f.rx[i] = px + ty * h;
    f.ry[i] = py - tx * h;
  }
}

export const outlinePath = (f: Frame): string => `${curve(f.lx, f.ly, false, true)}${curve(f.rx, f.ry, true, false)}Z`;
export const spinePath = (f: Frame): string => curve(f.sx, f.sy, false, true);

/** Heading of the head, as a unit vector pointing where the creature is going. */
export function heading(f: Frame): Pt {
  const dx = f.sx[0]! - f.sx[4]!;
  const dy = f.sy[0]! - f.sy[4]!;
  const m = Math.hypot(dx, dy) || 1;
  return { x: dx / m, y: dy / m };
}

export const hsl = (h: number, s: number, l: number, a = 1): string =>
  `hsl(${utils.round(h, 0)} ${s}% ${l}% / ${a})`;
