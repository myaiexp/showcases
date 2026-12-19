// The card's script: polls at n = 100, then n = 1,000, so the bell narrows
import type { Stage } from '../../shared/stage.ts';

export interface CardApi {
  /** Sets the sample size and clears the polls. */
  setN(n: number): void;
  poll(times: number): void;
}

const TICK_MS = 520;
const CYCLE = 18;
const POLLING = 14;
const PER_TICK = 22;

/** One run is 14 ticks of polling and 4 of rest; runs alternate between n = 100 and n = 1,000. */
export function runCard(stage: Stage, api: CardApi): void {
  stage.every(TICK_MS, (i) => {
    const run = Math.floor((i - 1) / CYCLE);
    const t = (i - 1) % CYCLE;
    if (t === 0 && i > 1) api.setN(run % 2 ? 1000 : 100);
    if (t < POLLING) api.poll(PER_TICK);
  });
}
