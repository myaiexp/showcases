// The card's script: one timer runs the hour from dawn to night across the three cities, with a refresh in the middle
import type { Live } from '../../shared/live.ts';
import { offsetFromHour } from './logic.ts';
import type { State } from './state.ts';

export interface Actions {
  live: Live;
  s: State;
  goTo(city: number): void;
  refresh(): void;
}

/** Seconds in one pass of the script; each entry below fires at its second. */
const LOOP = 26;

/** Starts at dawn and runs at one step a second. Returns a cancel for `live.onDispose`. */
export function runPreview({ live, s, goTo, refresh }: Actions): () => void {
  /** Moves the strip's x, so the hour (a mapValue of it) glides there over `seconds`. */
  const glide = (hour: number, seconds: number): void => {
    live.slot('strip:x').animate(s.stripX, offsetFromHour(hour), { duration: seconds, ease: 'easeInOut' });
  };
  const steps: Record<number, () => void> = {
    0: () => {
      goTo(0);
      glide(14, 10);
    },
    5: refresh,
    10: () => {
      goTo(1);
      glide(20.5, 7);
    },
    17: () => {
      goTo(2);
      glide(23, 6);
    },
    23: () => {
      goTo(0);
      glide(4.5, 3);
    },
  };
  s.stripX.set(offsetFromHour(4.5));
  let tick = 0;
  const step = (): void => {
    steps[tick % LOOP]?.();
    tick++;
  };
  step();
  return live.every(1, step);
}
