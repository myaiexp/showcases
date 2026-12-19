// One room's motion values (targets and their springs) and the link between a dragged handle and a level
import { mapValue, motionValue, springValue, styleEffect, transformValue, type MotionValue } from 'motion';
import type { Live } from '../../shared/live.ts';
import type { RoomDef } from './data.ts';
import { levelFromY, nextTemp, yFromLevel, type RoomState } from './model.ts';

export interface RoomValues {
  def: RoomDef;
  /** Light target (0..1), and the spring that follows it: the fill, the halo and the tile glow read the spring. */
  level: MotionValue<number>;
  light: MotionValue<number>;
  /** Thermostat setpoint, and a spring on it whose text rolls. */
  temp: MotionValue<number>;
  shown: MotionValue<number>;
  /** Blinds open amount (0..1) and its spring. */
  open: MotionValue<number>;
  view: MotionValue<number>;
  /** Padlock shackle: 0 closed (locked), 1 lifted (unlocked). */
  lock: MotionValue<number>;
  locked: boolean;
}

/** Creates a room's values; `live` destroys them. */
export function createValues(def: RoomDef, live: Live): RoomValues {
  const { start } = def;
  const level = motionValue(start.light);
  const light = springValue(level, { stiffness: 220, damping: 22 });
  const temp = motionValue(start.temp);
  const shown = springValue(temp, { stiffness: 190, damping: 30 });
  const open = motionValue(start.open);
  const view = springValue(open, { stiffness: 170, damping: 20 });
  const lock = motionValue(start.locked ? 0 : 1);
  live.onDispose(() => [level, light, temp, shown, open, view, lock].forEach((v) => v.destroy()));
  return { def, level, light, temp, shown, open, view, lock, locked: start.locked };
}

export const stateOf = (r: RoomValues): RoomState => ({
  light: r.level.get(),
  temp: r.temp.get(),
  open: r.open.get(),
  locked: r.locked,
});

/** One thermostat step (a press is repeats 0). */
export function nudge(r: RoomValues, dir: 1 | -1, repeats: number): void {
  r.temp.set(nextTemp(r.temp.get(), dir, repeats));
}

/** Binds the padlock shackles of one room (the tile's and the panel's) to its lock value. */
export function bindLock(r: RoomValues, icons: Element[], live: Live): void {
  const lift = mapValue(r.lock, [0, 1], [0, -3.2]);
  const tint = mapValue(r.lock, [0, 1], ['#7be3a6', '#ffb454']);
  for (const icon of icons) {
    live.onDispose(styleEffect(icon.querySelector<SVGElement>('.sh-sh')!, { y: lift }));
    live.onDispose(styleEffect(icon as HTMLElement, { color: tint }));
  }
  live.onDispose(() => [lift, tint].forEach((v) => v.destroy()));
}

/**
 * Keeps a dragged handle's pixel `y` and a 0..1 `level` in step both ways. Whichever side moved last
 * writes the other, and a write caused by the link is not written back, so a drag's elastic
 * overshoot stays on `y` while `level` stays clamped.
 */
export function linkAxis(y: MotionValue<number>, level: MotionValue<number>, range: MotionValue<number>, live: Live): void {
  let busy = false;
  const guarded = (fn: () => void) => (): void => {
    if (busy) return;
    busy = true;
    fn();
    busy = false;
  };
  const toLevel = guarded(() => level.set(levelFromY(y.get(), range.get())));
  const toY = guarded(() => y.jump(yFromLevel(level.get(), range.get())));
  live.onDispose(y.on('change', toLevel));
  live.onDispose(level.on('change', toY));
  live.onDispose(range.on('change', toY));
  toY();
}

/** A derived value that is destroyed with the piece. */
export function derive<T>(live: Live, fn: () => T): MotionValue<T> {
  const v = transformValue(fn);
  live.onDispose(() => v.destroy());
  return v;
}
