// Floating Legend: floating draws the legend over the series area
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (floating: boolean): AgChartOptions => ({
    data: [
      { month: 'Jan', tea: 24, coffee: 41, cocoa: 12 },
      { month: 'Feb', tea: 28, coffee: 38, cocoa: 18 },
      { month: 'Mar', tea: 21, coffee: 47, cocoa: 15 },
      { month: 'Apr', tea: 32, coffee: 52, cocoa: 9 },
    ],
    series: [
      { type: 'line', xKey: 'month', yKey: 'tea', yName: 'Tea' },
      { type: 'line', xKey: 'month', yKey: 'coffee', yName: 'Coffee' },
      { type: 'line', xKey: 'month', yKey: 'cocoa', yName: 'Cocoa' },
    ],
    legend: {
      position: {
        placement: 'right-top', // start at the right edge, top
        floating, // draw over the series area instead of beside it
        xOffset: floating ? -50 : 0, // then move 50px left...
        yOffset: floating ? 75 : 0, // ...and 75px down
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (floating: boolean) => {
    if (!stage.preview) stage.say(`position: { placement: 'right-top', floating: ${floating} }`);
    void chart.update({ ...stage.options, ...build(floating) });
  };
  set(true);
  stage.toggle('floating', { checked: true, onChange: set });
  if (stage.preview) stage.every(1600, (i) => set(i % 2 === 1));
  return stage.dispose;
}
