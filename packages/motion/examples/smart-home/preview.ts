// The card's script: one timer calls the piece's own actions (scenes, rooms, thermostat, lock all)
import type { Live } from '../../shared/live.ts';
import type { LockAll } from './lock.ts';
import type { Nav } from './nav.ts';
import type { Scenes } from './scenes.ts';
import { nudge, type RoomValues } from './values.ts';

export interface Actions {
  live: Live;
  rooms: RoomValues[];
  nav: Nav;
  scenes: Scenes;
  lockAll: LockAll;
}

const LOOP = 26;

/** Runs the script at one step a second; returns a cancel for `live.onDispose`. */
export function runPreview({ live, rooms, nav, scenes, lockAll }: Actions): () => void {
  /** A held + button: the first press, then repeats whose step grows. */
  const hold = (room: number, dir: 1 | -1, taps: number): void => {
    for (let k = 0; k < taps; k++) live.after(k * 0.2, () => nudge(rooms[room]!, dir, k < 1 ? 0 : k * 3));
  };
  const steps: Record<number, () => void> = {
    0: () => scenes.apply('morning'),
    2: () => nav.select(1),
    3: () => hold(1, 1, 5),
    6: () => scenes.apply('movie'),
    8: () => nav.select(2),
    10: () => hold(2, -1, 4),
    12: () => lockAll.demo(true),
    15: () => nav.select(3),
    17: () => scenes.apply('night'),
    20: () => nav.select(0),
    22: () => nav.close(),
    23: () => scenes.apply('morning'),
    25: () => nav.select(0),
  };
  let tick = 0;
  const step = (): void => {
    steps[tick % LOOP]?.();
    tick++;
  };
  step();
  return live.every(1, step);
}
