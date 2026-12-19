// Steering maths for the autopilot: repulsion from threats and lead aiming (no Phaser)
export interface Vec {
  x: number;
  y: number;
}

export interface Threat extends Vec {
  /** How much it matters (default 1): a charging dasher counts more than a drifter. */
  w?: number;
}

/**
 * A push away from `threats` inside `radius`: each adds a unit vector pointing from it to
 * `self`, scaled by its weight and by how close it is (quadratically). Length is not capped.
 */
export function repel(self: Vec, threats: readonly Threat[], radius: number, count = threats.length): Vec {
  let x = 0;
  let y = 0;
  for (let i = 0; i < count; i++) {
    const t = threats[i]!;
    const dx = self.x - t.x;
    const dy = self.y - t.y;
    const d = Math.hypot(dx, dy);
    if (d >= radius) continue;
    const k = (t.w ?? 1) * (1 - d / radius) ** 2;
    if (d < 1e-6) {
      x += k;
    } else {
      x += (dx / d) * k;
      y += (dy / d) * k;
    }
  }
  return { x, y };
}

/**
 * Where to aim a shot of `speed` fired from `from` so it meets a target at `target` moving at
 * the constant velocity `vel`: the intercept point, or null when the shot can never catch it.
 */
export function leadAim(from: Vec, speed: number, target: Vec, vel: Vec): Vec | null {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const a = vel.x * vel.x + vel.y * vel.y - speed * speed;
  const b = 2 * (dx * vel.x + dy * vel.y);
  const c = dx * dx + dy * dy;
  let t: number;
  if (Math.abs(a) < 1e-9) {
    if (Math.abs(b) < 1e-9) return null;
    t = -c / b;
  } else {
    const disc = b * b - 4 * a * c;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    const t1 = (-b - s) / (2 * a);
    const t2 = (-b + s) / (2 * a);
    const lo = Math.min(t1, t2);
    const hi = Math.max(t1, t2);
    t = lo >= 0 ? lo : hi;
  }
  if (!(t >= 0)) return null;
  return { x: target.x + vel.x * t, y: target.y + vel.y * t };
}

/** A push away from the walls of a square arena, growing inside `margin` of an edge. */
export function wallPush(self: Vec, size: number, margin: number): Vec {
  const k = (d: number): number => (d < margin ? (1 - d / margin) ** 2 : 0);
  return { x: k(self.x) - k(size - self.x), y: k(self.y) - k(size - self.y) };
}
