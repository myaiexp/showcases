// Legend Series Stroke: item.showSeriesStroke draws the series line in the legend
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (showSeriesStroke: boolean): AgChartOptions => ({
    data: [
      { month: 'Jan', tea: 24, coffee: 41, cocoa: 12 },
      { month: 'Feb', tea: 28, coffee: 38, cocoa: 18 },
      { month: 'Mar', tea: 21, coffee: 47, cocoa: 15 },
      { month: 'Apr', tea: 32, coffee: 52, cocoa: 9 },
    ],
    series: [
      { type: 'line', xKey: 'month', yKey: 'tea', yName: 'Tea', strokeWidth: 3 },
      { type: 'line', xKey: 'month', yKey: 'coffee', yName: 'Coffee', lineDash: [6, 4] },
      { type: 'line', xKey: 'month', yKey: 'cocoa', yName: 'Cocoa', marker: { enabled: false } },
    ],
    legend: { item: { showSeriesStroke } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (on: boolean) => {
    if (!stage.preview) stage.say(`legend.item.showSeriesStroke: ${on}`);
    void chart.update({ ...stage.options, ...build(on) });
  };
  set(true);
  stage.toggle('showSeriesStroke', { checked: true, onChange: set });
  if (stage.preview) stage.every(1500, (i) => set(i % 2 === 1));
  return stage.dispose;
}
