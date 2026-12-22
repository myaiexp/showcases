// Pure physics: a ball (circle) against rectangles, walls and the angled paddle
export type Rect = { x: number; y: number; w: number; h: number };
export type Ball = { x: number; y: number; vx: number; vy: number; r: number };

/** Contact normal and penetration of the ball against a rectangle, or null. */
export function hitRect(b: Ball, r: Rect): { nx: number; ny: number; depth: number } | null {
  const cx = Math.max(r.x, Math.min(b.x, r.x + r.w));
  const cy = Math.max(r.y, Math.min(b.y, r.y + r.h));
  const dx = b.x - cx;
  const dy = b.y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 > b.r * b.r) return null;
  if (d2 > 0) {
    const d = Math.sqrt(d2);
    return { nx: dx / d, ny: dy / d, depth: b.r - d };
  }
  // centre inside the rectangle: leave by the nearest edge
  const gaps = [b.x - r.x, r.x + r.w - b.x, b.y - r.y, r.y + r.h - b.y];
  const m = Math.min(...gaps);
  const i = gaps.indexOf(m);
  const n = [[-1, 0], [1, 0], [0, -1], [0, 1]][i]!;
  return { nx: n[0]!, ny: n[1]!, depth: b.r + m };
}

/** Pushes the ball out of the rectangle and reflects it; true if it touched. */
export function bounceRect(b: Ball, r: Rect): boolean {
  const h = hitRect(b, r);
  if (!h) return false;
  b.x += h.nx * h.depth;
  b.y += h.ny * h.depth;
  const dot = b.vx * h.nx + b.vy * h.ny;
  if (dot < 0) {
    b.vx -= 2 * dot * h.nx;
    b.vy -= 2 * dot * h.ny;
  }
  return true;
}

/** Keeps the speed constant and the ball from running almost flat. */
export function keepSpeed(b: Ball, speed: number): void {
  const len = Math.hypot(b.vx, b.vy) || 1;
  b.vx = (b.vx / len) * speed;
  b.vy = (b.vy / len) * speed;
  const min = speed * 0.28;
  if (Math.abs(b.vy) < min) {
    b.vy = (b.vy < 0 ? -1 : 1) * min;
    const rest = Math.sqrt(Math.max(0, speed * speed - b.vy * b.vy));
    b.vx = (b.vx < 0 ? -1 : 1) * rest;
  }
}

/** Left, right and top walls; true if one was hit. */
export function bounceWalls(b: Ball, w: number, top: number): boolean {
  let hit = false;
  if (b.x < b.r) {
    b.x = b.r;
    b.vx = Math.abs(b.vx);
    hit = true;
  }
  if (b.x > w - b.r) {
    b.x = w - b.r;
    b.vx = -Math.abs(b.vx);
    hit = true;
  }
  if (b.y < top + b.r) {
    b.y = top + b.r;
    b.vy = Math.abs(b.vy);
    hit = true;
  }
  return hit;
}

/** The paddle's rule (centre x, y, width, thickness). A hit's angle follows where it lands. */
export function bouncePaddle(b: Ball, p: { x: number; y: number; w: number; h: number }, speed: number): boolean {
  if (b.vy <= 0) return false;
  const r: Rect = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
  if (!hitRect(b, r)) return false;
  const off = Math.max(-1, Math.min(1, (b.x - p.x) / (p.w / 2)));
  const angle = off * 1.05; // about 60 degrees from vertical at the ends
  b.vx = Math.sin(angle) * speed;
  b.vy = -Math.cos(angle) * speed;
  b.y = r.y - b.r;
  return true;
}
