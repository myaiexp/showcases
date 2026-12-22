// Card helpers: a seeded rng, normal draws, and timers that step signals in cards only
import type { View } from 'vega';
import type { Stage } from './stage.ts';

export { seeded as rng } from '@/random.ts';

/** Standard normal draws (Box-Muller) from a uniform generator. */
export function normals(rand: () => number): () => number {
  return () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
}

/** Cards only: step one signal through `values` on a timer. The full view's controls stay in charge. */
export function cycle(stage: Stage, view: View, name: string, values: readonly unknown[], ms = 1500): void {
  if (!stage.preview) return;
  stage.every(ms, (i) => {
    view.signal(name, values[i % values.length]);
    return view.runAsync().then(() => undefined);
  });
}

/**
 * Cards only: every `ms`, set several signals at once to the next entry of `steps`
 * (an object per step, e.g. `{lo: 0, hi: 50}`).
 */
export function cycleSteps(stage: Stage, view: View, steps: readonly Record<string, unknown>[], ms = 1500): void {
  if (!stage.preview) return;
  stage.every(ms, (i) => {
    const step = steps[i % steps.length] ?? {};
    for (const [name, value] of Object.entries(step)) view.signal(name, value);
    return view.runAsync().then(() => undefined);
  });
}
