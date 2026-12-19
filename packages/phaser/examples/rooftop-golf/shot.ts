// Rooftop Golf shot model: drag to velocity, friction, scoring words, card
export interface Vec {
  x: number;
  y: number;
}

/** Fastest launch speed, world units per second. */
export const MAX_SPEED = 1050;
/** Pull-back, in CSS pixels, that gives full power; shorter than DEAD_DRAG cancels the shot. */
export const FULL_DRAG = 150;
export const DEAD_DRAG = 14;
/** Fraction of its speed a rolling ball keeps after one second (Arcade damping drag). */
export const DAMPING = 0.45;
/** Constant rolling resistance, units per second squared. */
export const ROLL_DECEL = 150;
export const SAND_DAMPING = 0.04;
export const SAND_DECEL = 520;
/** Below this a ball that nothing pushes comes to rest. */
export const STOP_SPEED = 26;
/** The cup keeps a ball only when it arrives slower than this. */
export const SINK_SPEED = 330;
/** Score stored for the best: higher is better, so 100 minus strokes over par. */
export const SCORE_BASE = 100;

export interface Shot extends Vec {
  /** 0..1 */
  power: number;
}

/** `drag` is the vector from the ball to the finger in CSS px; the ball goes the other way. */
export function shotVelocity(drag: Vec, max = MAX_SPEED, full = FULL_DRAG): Shot {
  const len = Math.hypot(drag.x, drag.y);
  if (len <= DEAD_DRAG) return { x: 0, y: 0, power: 0 };
  const power = Math.min(1, (len - DEAD_DRAG) / (full - DEAD_DRAG));
  const k = (-power * max) / len;
  return { x: drag.x * k, y: drag.y * k, power };
}

/** One fixed step of rolling friction on a speed. */
export function rollStep(speed: number, dt: number, sand = false): number {
  const kept = speed * Math.pow(sand ? SAND_DAMPING : DAMPING, dt);
  return Math.max(0, kept - (sand ? SAND_DECEL : ROLL_DECEL) * dt);
}

/** Speed left after rolling `dist` units on plain turf from `v0`; 0 when it stops short. */
export function speedAfter(v0: number, dist: number): number {
  const dt = 1 / 60;
  let v = v0;
  let d = 0;
  while (v > STOP_SPEED && d < dist) {
    d += v * dt;
    v = rollStep(v, dt);
  }
  return d >= dist ? v : 0;
}

/** The launch speed that arrives `dist` away at `arrive` units per second (0: stops there). */
export function speedForDistance(dist: number, arrive = 0, max = MAX_SPEED): number {
  let lo = 0;
  let hi = max;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (speedAfter(mid, dist) >= Math.max(arrive, 0.001)) hi = mid;
    else lo = mid;
  }
  return hi;
}

export function scoreWord(strokes: number, par: number): string {
  if (strokes <= 1) return 'Hole in one';
  const d = strokes - par;
  if (d <= -3) return 'Albatross';
  const words = ['Eagle', 'Birdie', 'Par', 'Bogey', 'Double bogey', 'Triple bogey'];
  return d <= 3 ? words[d + 2]! : `+${d}`;
}

export interface Card {
  strokes: number;
  par: number;
  over: number;
  played: number;
}

/** Totals over the holes finished so far (null = not played). */
export function card(strokes: readonly (number | null)[], pars: readonly number[]): Card {
  let s = 0;
  let p = 0;
  let played = 0;
  strokes.forEach((n, i) => {
    if (n == null) return;
    s += n;
    p += pars[i] ?? 0;
    played++;
  });
  return { strokes: s, par: p, over: s - p, played };
}

export function overLabel(over: number): string {
  return over === 0 ? 'E' : over > 0 ? `+${over}` : `\u2212${-over}`;
}

export const toScore = (over: number): number => SCORE_BASE - over;
export const fromScore = (score: number): number => SCORE_BASE - score;
