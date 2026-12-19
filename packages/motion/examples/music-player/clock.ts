// Playback clock: an elapsed-seconds motion value that one linear animation advances while playing
import { motionValue, type MotionValue } from 'motion';
import type { Controls, Live } from '../../shared/live.ts';

export interface Clock {
  elapsed: MotionValue<number>;
  duration(): number;
  playing(): boolean;
  setPlaying(on: boolean): void;
  /** Loads a track of `seconds`, starting `at` seconds in. */
  load(seconds: number, at?: number): void;
  /** Moves to `t`; the clock carries on from there if it is playing. */
  seek(t: number): void;
  /** Stops advancing without changing `playing` (a scrub is in progress); seek() resumes. */
  freeze(): void;
  destroy(): void;
}

/** `onEnd` runs when a track plays out. */
export function createClock(live: Live, onEnd: () => void): Clock {
  const elapsed = motionValue(0);
  let length = 1;
  let on = false;
  let run: Controls | undefined;

  const halt = (): void => {
    if (!run) return;
    const t = elapsed.get();
    run.stop();
    run = undefined;
    elapsed.set(t);
  };
  const start = (): void => {
    halt();
    if (!on) return;
    const left = length - elapsed.get();
    if (left <= 0.02) {
      elapsed.set(length);
      return onEnd();
    }
    // A single linear animation is the whole clock; the slot stops the previous one.
    const c = live.slot('clock').animate(elapsed, length, { duration: left, ease: 'linear' });
    run = c;
    c.finished.then(() => {
      if (run === c) {
        run = undefined;
        onEnd();
      }
    });
  };

  return {
    elapsed,
    duration: () => length,
    playing: () => on,
    setPlaying(next) {
      if (next === on) return;
      on = next;
      start();
    },
    load(seconds, at = 0) {
      halt();
      length = seconds;
      elapsed.set(at);
      start();
    },
    seek(t) {
      halt();
      elapsed.set(Math.min(Math.max(0, t), length));
      start();
    },
    freeze: halt,
    destroy: () => elapsed.destroy(),
  };
}
