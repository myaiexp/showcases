// Theme Overrides: overrides.common and series specific overrides
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { fruit: 'Apples', kilos: 120 },
  { fruit: 'Pears', kilos: 85 },
  { fruit: 'Plums', kilos: 64 },
  { fruit: 'Cherries', kilos: 42 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Orchard harvest' },
      data,
      legend: { enabled: false },
      theme: {
        baseTheme: 'ag-default-dark',
        palette: {
          fills: ['#006f9b', '#ff7faa', '#00994d', '#ff8833', '#00a0dd'],
          strokes: ['#003f58', '#934962', '#004a25', '#914d1d', '#006288'],
        },
        overrides: {
          common: { title: { fontSize: 24 } },
          bar: { series: { label: { enabled: true, color: 'white' }, strokeWidth: 1 } },
        },
      },
      // Nothing about labels or stroke is set here: they come from the theme.
      series: [{ type: 'bar', xKey: 'fruit', yKey: 'kilos', yName: 'Kilos' }],
    }),
  );
  return stage.dispose;
}
