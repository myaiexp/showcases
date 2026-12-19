// Bounce Garden physics: fixed-step deterministic balls on ledges; world is 1 wide, `height` tall, one scale
export const DT = 1 / 240;
export const GRAVITY = 1.8;
export const BALL_R = 0.02;
export const MAX_LEDGES = 12;
export const POOL = 16;
export const MIN_LEDGE = 0.05;
export const MAX_LEDGE = 0.6;
export const DROPPER_X = [0.2, 0.5, 0.8] as const;
export const DROPPER_Y = 0.05;
const RESTITUTION = 0.72;
/** Normal speed under which a contact slides instead of bouncing, and makes no sound. */
const REST_SPEED = 0.1;
const LIFETIME = 14;
const HIT_COOLDOWN = 0.06;

export interface Ledge {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  len: number;
}
export type LedgeSpec = readonly [x1: number, y1: number, x2: number, y2: number];

export interface Ball {
  live: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  dropper: number;
  age: number;
  lastLedge: number;
  cool: number;
}

export interface Impact {
  t: number;
  ledge: number;
  dropper: number;
  x: number;
  y: number;
  speed: number;
  len: number;
}

interface QueuedDrop {
  step: number;
  dropper: number;
}

export class Sim {
  readonly balls: Ball[] = Array.from({ length: POOL }, () => ({
    live: false, x: 0, y: 0, vx: 0, vy: 0, dropper: 0, age: 0, lastLedge: -1, cool: 0,
  }));
  ledges: Ledge[] = [];
  /** World height (the canvas's h / w); the world is always 1 wide, so lengths are true at any aspect. */
  height = 1;
  /** Steps taken so far; time is `step * DT`. */
  step = 0;
  private queue: QueuedDrop[] = [];
  private nextLedgeId = 1;
  private drops = 0;
  private out: Impact[] = [];

  get t(): number {
    return this.step * DT;
  }

  /** Back to time zero with no balls and no queued drops; ledges stay. */
  reset(): void {
    for (const b of this.balls) b.live = false;
    this.queue.length = 0;
    this.step = 0;
    this.drops = 0;
  }

  /** Sets the world's aspect; ledges keep their relative place, balls in flight are dropped. */
  setAspect(height: number): void {
    if (!(height > 0) || height === this.height) return;
    const k = height / this.height;
    this.height = height;
    for (const l of this.ledges) {
      l.y1 *= k;
      l.y2 *= k;
      l.len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1);
    }
    for (const b of this.balls) b.live = false;
  }

  /** Replaces the ledges with normalised (0..1 both ways) specs, mapped into this world. */
  setLedges(specs: readonly LedgeSpec[]): void {
    this.ledges = [];
    for (const s of specs) this.addLedge(s[0], s[1] * this.height, s[2], s[3] * this.height);
  }

  /** Adds a ledge in world units (the oldest goes past 12); null when it is too short. */
  addLedge(x1: number, y1: number, x2: number, y2: number): Ledge | null {
    const c = (v: number): number => Math.min(1, Math.max(0, v));
    const cy = (v: number): number => Math.min(this.height, Math.max(0, v));
    let len = Math.hypot(x2 - x1, y2 - y1);
    if (len < MIN_LEDGE) return null;
    if (len > MAX_LEDGE) {
      const k = MAX_LEDGE / len;
      x2 = x1 + (x2 - x1) * k;
      y2 = y1 + (y2 - y1) * k;
      len = MAX_LEDGE;
    }
    const ledge = { id: this.nextLedgeId++, x1: c(x1), y1: cy(y1), x2: c(x2), y2: cy(y2), len };
    this.ledges.push(ledge);
    if (this.ledges.length > MAX_LEDGES) this.ledges.shift();
    return ledge;
  }

  removeLedge(id: number): void {
    this.ledges = this.ledges.filter((l) => l.id !== id);
  }

  /** The ledge nearest (px, py) within `reach` (world units), or null. */
  nearestLedge(px: number, py: number, reach: number): Ledge | null {
    let best: Ledge | null = null;
    let bd = reach;
    for (const l of this.ledges) {
      const d = segDist(px, py, l);
      if (d < bd) {
        bd = d;
        best = l;
      }
    }
    return best;
  }

  /** Queues a drop for audio time `t` (rounded to a step). */
  queueDrop(t: number, dropper: number): void {
    const step = Math.max(this.step, Math.round(t / DT));
    let i = this.queue.length;
    while (i > 0 && this.queue[i - 1]!.step > step) i--;
    this.queue.splice(i, 0, { step, dropper });
  }

  /** Releases a ball now; false when every pooled ball is in flight. */
  drop(dropper: number): boolean {
    const b = this.balls.find((x) => !x.live);
    if (!b) return false;
    // A counter-based wobble keeps balls from landing on the same spot, deterministically.
    const wobble = (((this.drops++ * 2654435761) >>> 0) % 1000) / 1000 - 0.5;
    Object.assign(b, {
      live: true, x: DROPPER_X[dropper % 3]!, y: DROPPER_Y, vx: wobble * 0.07, vy: 0,
      dropper: dropper % 3, age: 0, lastLedge: -1, cool: 0,
    });
    return true;
  }

  /** Steps to time `t` and returns the impacts on the way (valid until the next call). */
  advanceTo(t: number): Impact[] {
    this.out = [];
    const target = Math.floor(t / DT + 1e-9);
    while (this.step < target) this.advance();
    return this.out;
  }

  private advance(): void {
    while (this.queue.length && this.queue[0]!.step <= this.step) this.drop(this.queue.shift()!.dropper);
    this.step++;
    const now = this.step * DT;
    for (const b of this.balls) {
      if (!b.live) continue;
      b.age += DT;
      b.cool -= DT;
      b.vy += GRAVITY * DT;
      b.x += b.vx * DT;
      b.y += b.vy * DT;
      if (b.x < BALL_R) {
        b.x = BALL_R;
        b.vx = Math.abs(b.vx) * RESTITUTION;
      } else if (b.x > 1 - BALL_R) {
        b.x = 1 - BALL_R;
        b.vx = -Math.abs(b.vx) * RESTITUTION;
      }
      for (const l of this.ledges) this.collide(b, l, now);
      if (b.y > this.height + 2 * BALL_R || b.age > LIFETIME) b.live = false;
    }
  }

  private collide(b: Ball, l: Ledge, now: number): void {
    const ex = l.x2 - l.x1;
    const ey = l.y2 - l.y1;
    const u = Math.min(1, Math.max(0, ((b.x - l.x1) * ex + (b.y - l.y1) * ey) / (ex * ex + ey * ey)));
    const cx = l.x1 + u * ex;
    const cy = l.y1 + u * ey;
    let dx = b.x - cx;
    let dy = b.y - cy;
    const d = Math.hypot(dx, dy);
    if (d >= BALL_R) return;
    if (d < 1e-7) {
      dx = ey / l.len;
      dy = -ex / l.len;
      if (dy > 0) {
        dx = -dx;
        dy = -dy;
      }
    } else {
      dx /= d;
      dy /= d;
    }
    b.x = cx + dx * BALL_R;
    b.y = cy + dy * BALL_R;
    const vn = b.vx * dx + b.vy * dy;
    if (vn >= 0) return;
    if (-vn > REST_SPEED) {
      b.vx -= (1 + RESTITUTION) * vn * dx;
      b.vy -= (1 + RESTITUTION) * vn * dy;
      if (b.lastLedge !== l.id || b.cool <= 0) {
        this.out.push({ t: now, ledge: l.id, dropper: b.dropper, x: b.x, y: b.y, speed: -vn, len: l.len });
      }
      b.lastLedge = l.id;
      b.cool = HIT_COOLDOWN;
    } else {
      b.vx -= vn * dx;
      b.vy -= vn * dy;
    }
  }
}

function segDist(px: number, py: number, l: Ledge): number {
  const ex = l.x2 - l.x1;
  const ey = l.y2 - l.y1;
  const u = Math.min(1, Math.max(0, ((px - l.x1) * ex + (py - l.y1) * ey) / (ex * ex + ey * ey)));
  return Math.hypot(px - (l.x1 + u * ex), py - (l.y1 + u * ey));
}
