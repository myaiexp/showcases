// Pond geometry: an organic superellipse sized to the stage, with a reach test and random points inside it
import { gsap } from 'gsap';

export interface Pt {
  x: number;
  y: number;
}

export interface Pond {
  w: number;
  h: number;
  cx: number;
  cy: number;
  /** Semi-axes of the pond. */
  a: number;
  b: number;
  /** The smaller semi-axis: the unit everything else is sized by. */
  u: number;
  /** The outline as a smooth closed path. */
  d: string;
  /** A point on the outline at angle t, with the radius scaled by k. */
  edge(t: number, k?: number): Pt;
}

const N = 3; // superellipse exponent: 2 is an ellipse, higher squares the corners
const E = 2 / N;

const wobble = (t: number): number =>
  1 + 0.03 * Math.sin(2 * t + 1.1) + 0.022 * Math.sin(3 * t + 0.4) + 0.015 * Math.sin(5 * t + 2);

function smoothClosed(pts: Pt[]): string {
  const n = pts.length;
  const at = (i: number): Pt => pts[(i + n) % n]!;
  let d = `M${at(0).x.toFixed(1)} ${at(0).y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1 = `${(p1.x + (p2.x - p0.x) / 6).toFixed(1)} ${(p1.y + (p2.y - p0.y) / 6).toFixed(1)}`;
    const c2 = `${(p2.x - (p3.x - p1.x) / 6).toFixed(1)} ${(p2.y - (p3.y - p1.y) / 6).toFixed(1)}`;
    d += `C${c1} ${c2} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return `${d}Z`;
}

export function makePond(w: number, h: number): Pond {
  const m = gsap.utils.clamp(10, 36, Math.min(w, h) * 0.06);
  const a = Math.max(40, w / 2 - m);
  const b = Math.max(40, h / 2 - m);
  const cx = w / 2;
  const cy = h / 2;
  const edge = (t: number, k = 1): Pt => {
    const c = Math.cos(t);
    const s = Math.sin(t);
    const f = wobble(t) * k;
    return { x: cx + a * f * Math.sign(c) * Math.abs(c) ** E, y: cy + b * f * Math.sign(s) * Math.abs(s) ** E };
  };
  const pts = Array.from({ length: 96 }, (_, i) => edge((i / 96) * Math.PI * 2));
  return { w, h, cx, cy, a, b, u: Math.min(a, b), d: smoothClosed(pts), edge };
}

/** How far out a point sits: 1 is the (unwobbled) outline, 0 the centre. */
export function reach(p: Pond, x: number, y: number): number {
  return (Math.abs((x - p.cx) / p.a) ** N + Math.abs((y - p.cy) / p.b) ** N) ** (1 / N);
}

export function randomIn(p: Pond, k: number): Pt {
  for (let i = 0; i < 24; i++) {
    const x = p.cx + gsap.utils.random(-1, 1) * p.a * k;
    const y = p.cy + gsap.utils.random(-1, 1) * p.b * k;
    if (reach(p, x, y) <= k) return { x, y };
  }
  return { x: p.cx, y: p.cy };
}

/** Pulls a point back inside reach k, along the line to the centre. */
export function pullIn(p: Pond, x: number, y: number, k: number): Pt {
  const r = reach(p, x, y);
  if (r <= k) return { x, y };
  const f = k / r;
  return { x: p.cx + (x - p.cx) * f, y: p.cy + (y - p.cy) * f };
}
