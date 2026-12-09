// Border Parameters: borderRadius and tooltipBorder in theme params
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', value: 12 },
  { month: 'Feb', value: 19 },
  { month: 'Mar', value: 15 },
  { month: 'Apr', value: 24 },
  { month: 'May', value: 21 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar for the bordered tooltip.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      theme: {
        baseTheme: 'ag-default-dark',
        params: {
          borderColor: '#5c6b8a',
          borderWidth: 1,
          borderRadius: 12,
          tooltipBorder: { width: 2, color: { ref: 'accentColor' } },
        },
      },
      series: [{ type: 'bar', xKey: 'month', yKey: 'value', yName: 'Value' }],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 5) + 0.5) / 5, 0.8));
  }
  return stage.dispose;
}
