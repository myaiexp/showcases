// The card's script: one timer calls the wallet's own actions (aim, flip, fan, select, pay)
import type { Live } from '../../shared/live.ts';
import { nextIndex } from './logic.ts';
import type { Pay } from './pay.ts';
import type { Stack } from './stack.ts';
import type { Tilt } from './tilt.ts';

export interface Actions {
  live: Live;
  stack: Stack;
  tilt: Tilt;
  pay: Pay;
}

const LOOP = 28;

/** Runs the script at one step a second; returns a cancel for `live.onDispose`. */
export function runPreview({ live, stack, tilt, pay }: Actions): () => void {
  const ids = stack.views.map((v) => v.id);
  let k = 0;
  const pick = (): void => {
    k = nextIndex(k, ids.length);
    stack.select(ids[k]!);
  };
  const aim = (u: number, v: number): (() => void) => () => tilt.aim(stack.front().id, u, v);
  const steps: Record<number, () => void> = {
    0: aim(0.7, -0.5),
    2: aim(-0.6, 0.5),
    3: () => stack.flip(),
    5: () => stack.flip(),
    6: () => stack.setFan(true),
    9: () => stack.setFan(false),
    10: pick,
    12: aim(0.5, 0.5),
    13: () => pay.demo(),
    17: pick,
    19: aim(-0.6, -0.3),
    21: pick,
    23: () => stack.setFan(true),
    25: pick,
    27: aim(0, 0),
  };
  let tick = 0;
  const step = (): void => {
    steps[tick % LOOP]?.();
    tick++;
  };
  step();
  return live.every(1, step);
}
