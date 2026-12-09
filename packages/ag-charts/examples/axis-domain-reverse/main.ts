// Axis Domain: Reverse: flip an axis so values grow the other way
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'With reverse on, the bars hang from the top of the chart.' });
  const build = (reverse: boolean): AgChartOptions => ({
    data: [
      { month: 'Jan', rainfall: 82 },
      { month: 'Feb', rainfall: 61 },
      { month: 'Mar', rainfall: 74 },
      { month: 'Apr', rainfall: 45 },
      { month: 'May', rainfall: 38 },
    ],
    series: [{ type: 'bar', xKey: 'month', yKey: 'rainfall', yName: 'Rainfall (mm)' }],
    axes: { y: { type: 'number', reverse } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (reverse: boolean) => {
    if (!stage.preview) stage.say(`y axis reverse: ${reverse}`);
    void chart.update({ ...stage.options, ...build(reverse) });
  };
  set(true);
  stage.toggle('reverse', { checked: true, onChange: set });
  if (stage.preview) stage.every(1600, (i) => set(i % 2 === 1));
  return stage.dispose;
}
