// Category Grid Lines: gridLine.enabled per axis
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Category axes default to no grid lines; number axes default to grid lines.' });
  let xGrid = true;
  let yGrid = false;
  const build = (): AgChartOptions => ({
    data: [
      { day: 'Mon', visits: 120 },
      { day: 'Tue', visits: 150 },
      { day: 'Wed', visits: 90 },
      { day: 'Thu', visits: 170 },
      { day: 'Fri', visits: 210 },
    ],
    series: [{ type: 'bar', xKey: 'day', yKey: 'visits', yName: 'Visits' }],
    axes: {
      x: { type: 'category', gridLine: { enabled: xGrid } },
      y: { type: 'number', gridLine: { enabled: yGrid } },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build() }));
  const apply = () => {
    if (!stage.preview) stage.say(`x gridLine.enabled: ${xGrid}, y gridLine.enabled: ${yGrid}`);
    void chart.update({ ...stage.options, ...build() });
  };
  apply();
  stage.toggle('x axis grid lines', {
    checked: xGrid,
    onChange: (on) => {
      xGrid = on;
      apply();
    },
  });
  stage.toggle('y axis grid lines', {
    checked: yGrid,
    onChange: (on) => {
      yGrid = on;
      apply();
    },
  });
  if (stage.preview) stage.every(1500, (i) => {
    xGrid = i % 2 === 0;
    yGrid = i % 4 >= 2;
    apply();
  });
  return stage.dispose;
}
