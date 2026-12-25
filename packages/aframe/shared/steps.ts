// Drives an example from one list: a card walks its steps or values on a timer, the full view gets buttons or a select
import { button, select } from './controls.ts';
import type { Stage } from './frame.ts';

/** What the step is called, what it does, and a shorter name for its button when the label is long. */
export type Step = readonly [label: string, run: () => void, buttonLabel?: string];

export interface StepOptions {
  /** How often a card runs the next step. */
  ms: number;
  /** Reports the step's label before it runs, for a step that reports its own result. */
  before?: (label: string) => void;
  /** Reports the step's label once it has run. */
  after?: (label: string) => void;
  /** The label of a single button that walks the steps in order. Without it, each step gets a button. */
  next?: string;
}

/** A card starts at the first step after `ms` and starts over after the last; the full view waits for a press. */
export function runSteps(stage: Stage, steps: readonly Step[], { ms, before, after, next }: StepOptions): void {
  const runStep = ([label, run]: Step): void => {
    before?.(label);
    run();
    after?.(label);
  };
  let count = 0;
  const runNext = (): void => runStep(steps[count++ % steps.length]!);

  if (stage.preview) stage.every(ms, runNext);
  else if (stage.bar) {
    if (next !== undefined) button(stage.bar, next, runNext);
    else for (const step of steps) button(stage.bar, step[2] ?? step[0], () => runStep(step));
  }
}

/**
 * Shows one of `values` at a time: a card moves to the next every `ms`, the full view gets a select.
 * The example shows `values[0]` itself (in its markup or by calling `apply`), so a card's first beat
 * shows the second value.
 */
export function cycleValues<T extends string>(
  stage: Stage,
  label: string,
  values: readonly T[],
  apply: (value: T) => void,
  { ms }: { ms: number },
): void {
  if (stage.preview) stage.every(ms, (i) => apply(values[i % values.length]!));
  else if (stage.bar) select(stage.bar, label, values, values[0]!, apply);
}
