// The card script: turn, recolour and explode on one timer
import type { Live } from '../../shared/live.ts';
import { FABRICS, FINISHES } from './data.ts';
import type { Explode } from './explode.ts';
import type { Spin } from './spin.ts';
import type { Swatches } from './swatches.ts';

export interface Actions {
  live: Live;
  spin: Spin;
  swatches: Swatches;
  explode: Explode;
}

/** Seconds between steps. */
const BEAT = 2.4;

/** Runs the first step now. Returns a cancel for `live.onDispose`. */
export function runPreview({ live, spin, swatches, explode }: Actions): () => void {
  let n = 0;
  const step = (): void => {
    n++;
    spin.turnTo(32 + n * 105);
    swatches.pick('fabric', n % FABRICS.length);
    if (n % 3 === 0) swatches.pick('finish', (n / 3) % FINISHES.length);
    // Open for two beats out of every six.
    explode.set(n % 6 === 4 || n % 6 === 5);
  };
  step();
  return live.every(BEAT, step);
}
