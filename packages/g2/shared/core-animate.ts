// Replay controls for the G2 animation examples: a duration slider and a replay button
import type { Chart } from '@antv/g2';
import type { Stage } from './stage.ts';
import { button, slider } from './controls.ts';

type Spec = Parameters<Chart['options']>[0];

/**
 * Renders `make(duration)`. In the full view it adds a duration slider and a replay button that
 * clears the chart and draws it again, so the enter animation plays on demand; a card is
 * rebuilt by the stage every few seconds, which replays it too.
 */
export async function playSpec(stage: Stage, chart: Chart, make: (duration: number) => Spec, duration = 1000): Promise<void> {
  const draw = async (ms: number): Promise<void> => {
    chart.clear();
    chart.options(make(ms));
    await chart.render();
  };
  let ms = duration;
  if (stage.bar) {
    slider(stage.bar, 'duration (ms)', [100, 3000, 100], ms, (v) => void draw((ms = v)));
    button(stage.bar, 'Replay', () => void draw(ms));
  }
  chart.options(make(ms));
  await chart.render();
}
