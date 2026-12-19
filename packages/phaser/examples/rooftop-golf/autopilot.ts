// Rooftop Golf autopilot: rolls at the hole's waypoints in order, power from distance, a seeded miss
import { NO_INTENT, type Intent } from './input.ts';
import { centerOf, lineClear, TILE, FAN_DIR, type Layout } from './layout.ts';
import { MAX_SPEED, speedForDistance, type Vec } from './shot.ts';
import { hash } from './textures.ts';

interface Plan {
  angle: number;
  power: number;
  t0: number;
}

export interface Memo {
  plan: Plan | null;
  readyAt: number;
  progress: number;
  hole: number;
}

export const newMemo = (): Memo => ({ plan: null, readyAt: -1, progress: -1, hole: -1 });

export interface AutoView {
  /** The ball is at rest and a shot is allowed. */
  ready: boolean;
  now: number;
  ball: Vec;
  layout: Layout;
  hole: number;
  strokes: number;
  seed: number;
  memo: Memo;
}

const THINK_MS = 450;
const AIM_MS = 850;

/** Extra rolling distance the turf model misses: sand eats pace, a headwind too, a tailwind helps. */
function routeExtra(l: Layout, a: Vec, b: Vec): number {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / (len || 1);
  const uy = (b.y - a.y) / (len || 1);
  let extra = l.at(Math.floor(a.x / TILE), Math.floor(a.y / TILE)) === ',' ? 90 : 0;
  for (let d = 0; d < len; d += 16) {
    const ch = l.at(Math.floor((a.x + ux * d) / TILE), Math.floor((a.y + uy * d) / TILE));
    if (ch === ',') extra += 22;
    const fan = FAN_DIR[ch];
    if (fan) extra -= (fan.x * ux + fan.y * uy) * 14;
  }
  return Math.max(0, extra);
}

/** Index of the waypoint to aim at: the next one in order the ball can reach in a straight line. */
function pickTarget(v: AutoView): number {
  const wps = v.layout.hole.waypoints;
  const m = v.memo;
  const here = { x: v.ball.x / TILE, y: v.ball.y / TILE };
  const at = (i: number): Vec => {
    const w = wps[i]!;
    return { x: w[0] + 0.5, y: w[1] + 0.5 };
  };
  wps.forEach((_w, i) => {
    const p = at(i);
    if (i < wps.length - 1 && Math.hypot(p.x - here.x, p.y - here.y) < 1.6) m.progress = Math.max(m.progress, i);
  });
  for (let i = m.progress + 1; i < wps.length; i++) if (lineClear(v.layout, here, at(i))) return i;
  // Knocked off the route: the clear waypoint nearest the ball, else the nearest of all.
  let best = -1;
  let bestD = Infinity;
  for (const clearOnly of [true, false]) {
    wps.forEach((_w, i) => {
      const p = at(i);
      const d = Math.hypot(p.x - here.x, p.y - here.y);
      if (d < bestD && d > 0.5 && (!clearOnly || lineClear(v.layout, here, p))) {
        best = i;
        bestD = d;
      }
    });
    if (best >= 0) return best;
  }
  return wps.length - 1;
}

function plan(v: AutoView): Plan {
  const l = v.layout;
  const i = pickTarget(v);
  const w = l.hole.waypoints[i]!;
  const to = centerOf({ c: w[0], r: w[1] });
  const dx = to.x - v.ball.x;
  const dy = to.y - v.ball.y;
  const dist = Math.hypot(dx, dy);
  const last = i === l.hole.waypoints.length - 1;
  const chimney = l.a !== null && w[0] === l.a.c && w[1] === l.a.r;
  const speed = speedForDistance(dist + routeExtra(l, v.ball, to), last ? 150 : chimney ? 70 : 0);
  const salt = v.hole * 41 + v.strokes;
  const err = (hash(v.seed, salt) - 0.5) * 2 * 0.075;
  const powerErr = 1 + (hash(v.seed + 7, salt) - 0.5) * 0.18;
  return { angle: Math.atan2(dy, dx) + err, power: Math.min(1, (speed / MAX_SPEED) * powerErr), t0: v.now };
}

export function think(v: AutoView): Intent {
  const m = v.memo;
  if (v.hole !== m.hole) {
    m.hole = v.hole;
    m.progress = -1;
    m.plan = null;
  }
  if (!v.ready) {
    m.readyAt = -1;
    m.plan = null;
    return NO_INTENT;
  }
  if (m.readyAt < 0) m.readyAt = v.now;
  if (!m.plan) {
    if (v.now - m.readyAt < THINK_MS) return NO_INTENT;
    m.plan = plan(v);
  }
  const p = m.plan;
  const t = (v.now - p.t0) / AIM_MS;
  if (t >= 1) {
    m.plan = null;
    m.readyAt = -1;
    return { aim: false, angle: p.angle, power: p.power, fire: true };
  }
  return { aim: true, angle: p.angle, power: p.power * Math.min(1, t * 1.6), fire: false };
}
