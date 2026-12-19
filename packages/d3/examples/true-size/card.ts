// The card's script: Greenland slides over Africa and home, Tissot circles fade in, the map morphs to Equal Earth and back
import type { Stage } from '../../shared/stage.ts';
import type { MapView } from './view.ts';

const GREENLAND = 'Greenland';
const OVER_AFRICA: [number, number] = [20, 3];

/** Runs the loop on stage timers; every step waits for the previous one's callback. */
export function runCard(stage: Stage, view: MapView): void {
  view.select(GREENLAND);
  const steps: ((next: () => void) => void)[] = [
    (next) => stage.after(900, next),
    (next) => view.glide(GREENLAND, OVER_AFRICA, 2600, next),
    (next) => stage.after(1500, next),
    (next) => view.reset(2200, next),
    (next) => {
      view.showTissot(true, 800);
      stage.after(1600, next);
    },
    (next) => view.morphTo('equalEarth', 1500, next),
    (next) => stage.after(1800, next),
    (next) => view.morphTo('mercator', 1500, next),
    (next) => {
      view.showTissot(false, 800);
      stage.after(900, next);
    },
  ];
  const run = (i: number): void => {
    if (!stage.alive) return;
    // No step may wait forever: if its callback never comes, a timer moves the loop on.
    let moved = false;
    let cancel = (): void => {};
    const next = (): void => {
      if (moved) return;
      moved = true;
      cancel();
      run(i + 1);
    };
    cancel = stage.after(8000, next);
    steps[i % steps.length]?.(next);
  };
  run(0);
}
