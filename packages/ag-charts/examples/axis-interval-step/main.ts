// Axis Interval: Step: interval.step fixes the gap between number ticks
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', score: 12 },
  { month: 'Feb', score: 35 },
  { month: 'Mar', score: 48 },
  { month: 'Apr', score: 41 },
  { month: 'May', score: 67 },
  { month: 'Jun', score: 82 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (step: number): AgChartOptions => ({
    data,
    series: [{ type: 'line', xKey: 'month', yKey: 'score', yName: 'Score' }],
    axes: { y: { type: 'number', min: 0, max: 100, interval: { step } } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(10) }));
  const set = (step: number) => {
    if (!stage.preview) stage.say(`interval: { step: ${step} }`);
    void chart.update({ ...stage.options, ...build(step) });
  };
  set(10);
  stage.slider('Step', { min: 5, max: 50, step: 5, value: 10, onInput: set });
  if (stage.preview) stage.every(1200, (i) => set([5, 10, 20, 25, 50][i % 5]!));
  return stage.dispose;
}
