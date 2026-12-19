// The scripted hand: sweeps through the mobile, then grabs a shape and nudges it (no DOM)
import type { Pt } from 'pts';

export interface Hand {
  x: number;
  y: number;
  down: boolean;
}

/** What the script needs to know about the mobile this frame. */
export interface Scene {
  width: number;
  height: number;
  hook: { x: number; y: number };
  /** Shape centres and how far each can be pulled from the hook. */
  centres: readonly Pt[];
  reach: readonly number[];
  /** Each shape's own string length in px. */
  strings: readonly number[];
  /** Pixels per rig unit: every gesture is sized in these so it is a nudge at any scale. */
  scale: number;
}

type Phase = 'sweep' | 'reach' | 'press' | 'pull' | 'hold';
const LENGTH: Record<Phase, number> = { sweep: 9000, reach: 900, press: 160, pull: 1800, hold: 500 };
const ease = (t: number): number => t * t * (3 - 2 * t);

export interface Script {
  /** Moves the hand on by `ms` and says where it is and whether it is pressing. */
  tick(ms: number, s: Scene): Hand;
}

/**
 * The same hand a reader would be: it sweeps across (the wind), walks up to a shape, presses it, eases
 * it a little to one side and lets go. Used by the card forever and by the full view until a real touch.
 */
export function createScript(): Script {
  let phase: Phase = 'sweep';
  let t = 0;
  let clock = 0;
  let turn = 0;
  let leaf = 0;
  let side = 1;
  const hand: Hand = { x: -1, y: -1, down: false };
  let from = { x: 0, y: 0 };

  const go = (next: Phase): void => {
    phase = next;
    t = 0;
    from = { x: hand.x, y: hand.y };
  };

  return {
    tick(ms, s) {
      t += ms;
      clock += ms / 1000;
      const hy = s.hook.y;
      const here = s.centres[leaf % s.centres.length]!;
      if (hand.x < 0) [hand.x, hand.y] = [s.width * 0.1, hy + s.height * 0.4];
      const u = Math.min(1, t / LENGTH[phase]);

      if (phase === 'sweep') {
        hand.x = s.width / 2 + s.width * 0.38 * Math.sin(clock * 0.45);
        hand.y = hy + s.height * (0.3 + 0.2 * Math.sin(clock * 0.9 + 0.6));
        hand.down = false;
        if (t > LENGTH.sweep) {
          leaf = turn++ * 3 + 1;
          // Away from the nearest neighbour, so the shape is never pushed onto another.
          const me = s.centres[leaf % s.centres.length]!;
          let near = Infinity;
          side = turn % 2 ? 1 : -1;
          s.centres.forEach((c, i) => {
            const d = Math.hypot(c.x - me.x, c.y - me.y);
            if (i !== leaf % s.centres.length && d < near) [near, side] = [d, c.x > me.x ? -1 : 1];
          });
          go('reach');
        }
      } else if (phase === 'reach') {
        hand.x = from.x + (here.x - from.x) * ease(u);
        hand.y = from.y + (here.y - from.y) * ease(u);
        if (u >= 1) go('press');
      } else if (phase === 'press') {
        [hand.x, hand.y, hand.down] = [here.x, here.y, true];
        if (u >= 1) go('pull');
      } else if (phase === 'pull') {
        // A nudge: under half the shape's own string sideways, so its rod stays level, however big the space.
        const r = Math.min(s.strings[leaf % s.strings.length]! * 0.25, s.reach[leaf % s.reach.length]! * 0.3, s.scale * 0.12);
        hand.x = from.x + side * r * ease(u);
        hand.y = from.y - r * 0.15 * ease(u);
        if (u >= 1) go('hold');
      } else if (u >= 1) {
        hand.down = false;
        go('sweep');
        clock = Math.asin(0.2) / 0.45;
      }
      return hand;
    },
  };
}
