// Legend Label Formatter: item.label.formatter rewrites the legend text
import { AgCharts, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', tea: 24, coffee: 41, cocoa: 12 },
  { month: 'Feb', tea: 28, coffee: 38, cocoa: 18 },
  { month: 'Mar', tea: 21, coffee: 47, cocoa: 15 },
  { month: 'Apr', tea: 32, coffee: 52, cocoa: 9 },
];
const total = (key: 'tea' | 'coffee' | 'cocoa') => data.reduce((sum, d) => sum + d[key], 0);

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const build = (custom: boolean): AgChartOptions => ({
    data,
    series: [
      { type: 'bar', xKey: 'month', yKey: 'tea', yName: 'Tea' },
      { type: 'bar', xKey: 'month', yKey: 'coffee', yName: 'Coffee' },
      { type: 'bar', xKey: 'month', yKey: 'cocoa', yName: 'Cocoa' },
    ],
    legend: {
      item: {
        label: custom
          ? {
              color: '#f5d76e',
              fontWeight: 'bold',
              // The default text is the series name; add the series total to it.
              formatter: ({ value }) => `${value} (${total(value.toLowerCase() as 'tea' | 'coffee' | 'cocoa')} sold)`,
            }
          : {},
      },
    },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build(true) }));
  const set = (custom: boolean) => {
    if (!stage.preview) stage.say(custom ? 'item.label.formatter and colour set' : 'Default legend labels');
    void chart.update({ ...stage.options, ...build(custom) });
  };
  set(true);
  stage.toggle('Custom labels', { checked: true, onChange: set });
  if (stage.preview) stage.every(1600, (i) => set(i % 2 === 1));
  return stage.dispose;
}
