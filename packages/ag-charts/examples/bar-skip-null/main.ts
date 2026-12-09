// Skip Null Bars: skipNullBars closes the gaps left by missing values
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (skipNullBars: boolean): AgChartOptions => ({
    data: [
      { month: 'Jan', online: 42, store: null, phone: 12 },
      { month: 'Feb', online: undefined, store: 38, phone: 15 },
      { month: 'Mar', online: 51, store: 44 },
      { month: 'Apr', online: null, store: undefined, phone: 20 },
      { month: 'May', online: 63, store: 52, phone: 18 },
    ],
    series: [
      { type: 'bar', xKey: 'month', yKey: 'online', yName: 'Online' },
      { type: 'bar', xKey: 'month', yKey: 'store', yName: 'Store' },
      { type: 'bar', xKey: 'month', yKey: 'phone', yName: 'Phone' },
    ],
    axes: { x: { type: 'category', skipNullBars } },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (skip: boolean) => {
    if (!stage.preview) stage.say(skip ? 'Skip Null Bars: skipNullBars: true' : 'Show Null Bars: skipNullBars: false');
    void chart.update({ ...stage.options, ...build(skip) });
  };
  set(true);
  stage.toggle('skipNullBars', { checked: true, onChange: set });
  if (stage.preview) stage.every(1600, (i) => set(i % 2 === 1));
  return stage.dispose;
}
