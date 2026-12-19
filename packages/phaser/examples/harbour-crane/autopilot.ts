// Crane operator for cards and the title: drops on the predicted landing point
import { NO_INTENT, type Intent } from './input.ts';
import { predictLanding, type Ballistic } from './swing.ts';

/** Everything the autopilot may look at: the hanging container and where it is meant to land. */
export interface CraneView {
  /** True once the container hangs ready to be released. */
  armed: boolean;
  /** Changes for every new container, so the autopilot forgets the last one. */
  serial: number;
  /** Seconds since this container was armed. */
  age: number;
  /** The container's centre and velocity (px, px/s; y grows downwards). */
  body: Ballistic;
  /** Where its centre sits when it lands on the stack. */
  groundY: number;
  /** The stack top's x, plus this drop's seeded aiming error. */
  aimX: number;
  /** The scene's own memo. */
  memo: Memo;
}

/** What the operator remembers between frames; each scene owns one. */
export interface Memo {
  serial: number;
  prev: number;
}

export const newMemo = (): Memo => ({ serial: -1, prev: Number.NaN });

/** One decision per frame: wait for the predicted landing to cross the aim point, then drop. */
export function think(v: CraneView): Intent {
  const memo = v.memo;
  if (!v.armed) return NO_INTENT;
  if (memo.serial !== v.serial) {
    memo.serial = v.serial;
    memo.prev = Number.NaN;
  }
  const d = predictLanding(v.body, v.groundY) - v.aimX;
  const crossed = !Number.isNaN(memo.prev) && Math.sign(memo.prev) !== Math.sign(d) && Math.abs(d) < 16;
  memo.prev = d;
  if (v.age < 0.35) return NO_INTENT;
  // After a long wait take what the swing offers rather than stall the round.
  const patient = v.age < 8 ? 3 : v.age < 12 ? 30 : Infinity;
  return crossed || Math.abs(d) < patient ? { drop: true } : NO_INTENT;
}
