// Legend Position: the twelve placement keywords around the chart
import { AgCharts, type AgChartLegendPlacement, type AgChartOptions } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const PLACEMENTS: AgChartLegendPlacement[] = [
  'bottom', 'top', 'right', 'left', 'top-right', 'right-top', 'bottom-left', 'left-bottom',
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'The series area resizes to make room; side legends are vertical.' });
  const build = (position: AgChartLegendPlacement): AgChartOptions => ({
    data: [
      { month: 'Jan', tea: 24, coffee: 41, cocoa: 12 },
      { month: 'Feb', tea: 28, coffee: 38, cocoa: 18 },
      { month: 'Mar', tea: 21, coffee: 47, cocoa: 15 },
      { month: 'Apr', tea: 32, coffee: 52, cocoa: 9 },
    ],
    series: [
      { type: 'bar', xKey: 'month', yKey: 'tea', yName: 'Tea' },
      { type: 'bar', xKey: 'month', yKey: 'coffee', yName: 'Coffee' },
      { type: 'bar', xKey: 'month', yKey: 'cocoa', yName: 'Cocoa' },
    ],
    legend: { position },
  });
  const chart = stage.own(AgCharts.create({ ...stage.options, ...build('bottom') }));
  const set = (p: AgChartLegendPlacement) => {
    if (!stage.preview) stage.say(`legend.position: '${p}'`);
    void chart.update({ ...stage.options, ...build(p) });
  };
  set('bottom');
  stage.select<AgChartLegendPlacement>('Position', { options: PLACEMENTS.map((value) => ({ value, label: value })), value: 'bottom', onChange: set });
  if (stage.preview) stage.every(1400, (i) => set(PLACEMENTS[(i + 1) % PLACEMENTS.length]!));
  return stage.dispose;
}
