// Axis Interval: Min and Max Spacing: tick density set in pixels
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { walk } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Resize the window: the tick count follows the available pixels.' });
  const data = walk(40, 500, 60, 3).map((load, minute) => ({ minute, load }));
  let min = 15;
  let max = 25;

  const build = (): AgChartOptions => ({
    data,
    series: [{ type: 'line', xKey: 'minute', yKey: 'load', yName: 'Load', marker: { enabled: false } }],
    axes: {
      x: { type: 'number' },
      y: { type: 'number', interval: { minSpacing: min, maxSpacing: max } },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`interval: { minSpacing: ${min}, maxSpacing: ${max} }`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.slider('minSpacing', {
    min: 10,
    max: 100,
    step: 5,
    value: min,
    onInput: (v) => {
      min = v;
      max = Math.max(max, min * 2);
      apply();
    },
  });
  stage.slider('maxSpacing', {
    min: 20,
    max: 200,
    step: 5,
    value: max,
    onInput: (v) => {
      max = v;
      min = Math.min(min, max / 2);
      apply();
    },
  });
  if (stage.preview) {
    const spacings: [number, number][] = [[15, 25], [40, 80], [80, 160]];
    stage.every(1500, (i) => {
      [min, max] = spacings[i % 3]!;
      apply();
    });
  }
  return stage.dispose;
}
