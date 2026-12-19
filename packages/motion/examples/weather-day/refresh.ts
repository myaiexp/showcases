// Pull to refresh: the spinner's rotation maps from the pull, a release past the threshold holds, spins and re-rolls the forecast
import { mapValue, motionValue, springValue, styleEffect, transformValue } from 'motion';
import type { Live } from '../../shared/live.ts';
import { rerollWorld } from './data.ts';
import { PULL_THRESHOLD } from './logic.ts';
import type { State } from './state.ts';

export interface Refresh {
  /** After a pull or swipe ends: refresh if the pull passed the threshold, else spring back. */
  release(): void;
  /** Refreshes now (the Refresh button, the card's script). */
  run(): void;
  busy(): boolean;
}

const HOLD = 54;
const SPRING = { type: 'spring', visualDuration: 0.4, bounce: 0.2 } as const;

/** `onRoll` runs once the new forecasts exist: refill the strip, redraw the details. */
export function buildRefresh(view: HTMLElement, s: State, live: Live, onRoll: () => void): Refresh {
  const pull = document.createElement('div');
  pull.className = 'wd-pull';
  pull.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg><span></span>`;
  view.prepend(pull);
  const label = pull.querySelector('span')!;

  const spin = motionValue(0);
  const progress = mapValue(s.pagerY, [0, PULL_THRESHOLD], [0, 1]);
  const grow = mapValue(s.pagerY, [0, PULL_THRESHOLD], [0.55, 1]);
  // The spinner turns with the pull; a spring smooths it, and the refresh's own spin adds on top.
  const pullRot = springValue(mapValue(s.pagerY, [0, PULL_THRESHOLD * 1.5], [0, 270]), { stiffness: 200, damping: 24 });
  const rotate = transformValue(() => pullRot.get() + spin.get());
  live.onDispose(() => [spin, progress, grow, pullRot, rotate].forEach((v) => v.destroy()));
  live.onDispose(styleEffect(pull, { opacity: progress, scale: grow }));
  live.onDispose(styleEffect(pull.querySelector<SVGElement>('svg')!, { rotate }));

  let busy = false;
  let shown = '';
  const text = (): void => {
    const t = busy ? 'Updating' : s.pagerY.get() >= PULL_THRESHOLD ? 'Release to refresh' : 'Pull to refresh';
    if (t !== shown) label.textContent = shown = t;
  };
  live.onDispose(s.pagerY.on('change', text));
  text();

  const back = (): void => void live.slot('pull:y').animate(s.pagerY, 0, SPRING);

  const run = (): void => {
    if (busy) return;
    busy = true;
    text();
    live.slot('pull:y').animate(s.pagerY, HOLD, SPRING);
    live.slot('pull:spin').animate(spin, [0, 360], { duration: 0.8, ease: 'linear', repeat: Infinity });
    live.after(1.3, () => {
      rerollWorld(s.world);
      s.mix.set(0);
      live.slot('pull:mix').animate(s.mix, 1, { duration: 1 });
      onRoll();
      // Finish the turn in progress: 360 degrees looks like 0, so the reset below does not show.
      const turned = spin.get() % 360;
      live.slot('pull:spin')
        .animate(spin, [turned, 360], { duration: ((360 - turned) / 360) * 0.8, ease: 'linear' })
        .then(() => spin.set(0));
      busy = false;
      text();
      back();
    });
  };

  return {
    run,
    busy: () => busy,
    release() {
      if (busy) live.slot('pull:y').animate(s.pagerY, HOLD, SPRING);
      else if (s.pagerY.get() >= PULL_THRESHOLD) run();
      else back();
    },
  };
}
