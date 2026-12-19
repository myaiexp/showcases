// Moth autopilot: flips for balls falling into a flipper zone, seeded plunge
import { FLIPPERS, FLIPPER_LEN } from './geometry.ts';
import type { Intent } from './input.ts';

export const PULL_FULL_MS = 900;

export interface BallView {
  x: number;
  y: number;
  /** Pixels per 60 Hz frame. */
  vx: number;
  vy: number;
  inLane: boolean;
}

/** What the autopilot may look at: the balls on the table and the plunger. */
export interface View {
  /** Scene time in ms. */
  time: number;
  balls: BallView[];
  count: number;
  /** How long the plunger has been pulled back, ms. */
  pullMs: number;
  /** How long the lane's ball has been waiting, ms. */
  waitMs: number;
  mem: Memory;
}

interface Side {
  /** When the next flip starts and when it lets go, scene ms. */
  at: number;
  until: number;
}
export interface Memory {
  rand: () => number;
  left: Side;
  right: Side;
  /** How long to pull this time, ms; 0 when not pulling. */
  pull: number;
}

export function newMemory(rand: () => number): Memory {
  return { rand, left: { at: 0, until: 0 }, right: { at: 0, until: 0 }, pull: 0 };
}

const FLIP_HOLD = 210;
/** y where the ball meets the flipper stem. */
const MEET_Y = 636;

export function think(view: View): Intent {
  const { mem, time } = view;
  const out: Intent = { left: false, right: false, pull: false };

  FLIPPERS.forEach((spec, i) => {
    const side = i === 0 ? mem.left : mem.right;
    const x0 = spec.side === 'left' ? spec.px - 22 : spec.px - FLIPPER_LEN - 6;
    const x1 = spec.side === 'left' ? spec.px + FLIPPER_LEN + 6 : spec.px + 22;
    if (time >= side.until) {
      for (let b = 0; b < view.count; b++) {
        const ball = view.balls[b]!;
        if (ball.inLane || ball.x < x0 || ball.x > x1 || ball.y < 540 || ball.y > 690) continue;
        const resting = Math.abs(ball.vy) < 0.4 && ball.y > 612;
        if (ball.vy <= 0.4 && !resting) continue;
        // Every so often the player simply misses it.
        if (mem.rand() < 0.1) {
          side.until = time + 300;
          break;
        }
        const eta = resting ? 0 : ((MEET_Y - ball.y) / Math.max(ball.vy, 1)) * (1000 / 60);
        side.at = time + Math.max(0, eta - 75 + (mem.rand() - 0.4) * 110);
        side.until = side.at + FLIP_HOLD;
        break;
      }
    }
    const on = time >= side.at && time < side.until;
    if (i === 0) out.left = on;
    else out.right = on;
  });

  const lane = view.balls.findIndex((b, i) => i < view.count && b.inLane);
  if (lane >= 0) {
    if (view.pullMs > 0 || view.waitMs > 250) {
      if (mem.pull === 0) mem.pull = PULL_FULL_MS * (0.5 + mem.rand() * 0.4);
      // Let go once the plunger is as far back as this shot wants.
      out.pull = view.pullMs < mem.pull;
      if (!out.pull && view.pullMs > 0) mem.pull = 0;
    }
  } else {
    mem.pull = 0;
  }
  return out;
}
