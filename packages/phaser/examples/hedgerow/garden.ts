// Hedgerow's garden: the path's control points, the fixed plots beside it, and a Phaser-free copy of the spline
export interface Pt {
  x: number;
  y: number;
}

/** The garden's size in world units; the path starts outside its left edge, in the hedge gap. */
export const GARDEN = { width: 760, height: 500 };

/** Control points of the single spline the beetles walk, hedge gap first, vegetable patch last. */
export const CONTROL: Pt[] = [
  { x: -30, y: 80 }, { x: 110, y: 80 }, { x: 240, y: 85 }, { x: 320, y: 140 }, { x: 330, y: 230 },
  { x: 250, y: 290 }, { x: 150, y: 300 }, { x: 90, y: 360 }, { x: 130, y: 430 }, { x: 250, y: 455 },
  { x: 380, y: 440 }, { x: 450, y: 380 }, { x: 440, y: 290 }, { x: 470, y: 200 }, { x: 560, y: 150 },
  { x: 650, y: 170 }, { x: 690, y: 250 }, { x: 670, y: 340 }, { x: 690, y: 410 },
];

/** Where defenders can stand: fixed, chosen so the path coverage differs from bend to straight. */
export const PLOTS: Pt[] = [
  { x: 200, y: 390 }, { x: 390, y: 240 }, { x: 270, y: 170 }, { x: 610, y: 210 }, { x: 370, y: 390 },
  { x: 500, y: 270 }, { x: 170, y: 140 }, { x: 260, y: 44 }, { x: 570, y: 100 }, { x: 720, y: 340 },
  { x: 610, y: 360 }, { x: 70, y: 440 }, { x: 480, y: 430 }, { x: 50, y: 140 },
];

/** Phaser's Math.CatmullRom, the formula behind Curves.Spline. */
function catmull(t: number, p0: number, p1: number, p2: number, p3: number): number {
  const c1 = 0.5 * (p2 - p0);
  const c2 = 0.5 * (p3 - p1);
  const t2 = t * t;
  return (2 * p1 - 2 * p2 + c1 + c2) * t * t2 + (-3 * p1 + 3 * p2 - 2 * c1 - c2) * t2 + c1 * t + p1;
}

/** The spline through `ctrl` (Phaser's uniform Catmull-Rom), `per` points per segment. */
export function splinePoints(ctrl: Pt[], per = 24): Pt[] {
  const n = ctrl.length;
  const at = (i: number): Pt => ctrl[Math.max(0, Math.min(n - 1, i))]!;
  const out: Pt[] = [];
  for (let i = 0; i < n - 1; i++) {
    for (let k = 0; k < per; k++) {
      const w = k / per;
      const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      out.push({ x: catmull(w, p0.x, p1.x, p2.x, p3.x), y: catmull(w, p0.y, p1.y, p2.y, p3.y) });
    }
  }
  out.push(at(n - 1));
  return out;
}

/** The points re-sampled every `step` px of arc length (what the Track is built from). */
export function resample(points: Pt[], step: number): Pt[] {
  const out: Pt[] = [points[0]!];
  let carry = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    let d = step - carry;
    while (d <= len) {
      out.push({ x: a.x + ((b.x - a.x) * d) / len, y: a.y + ((b.y - a.y) * d) / len });
      d += step;
    }
    carry = len - (d - step);
  }
  return out;
}
