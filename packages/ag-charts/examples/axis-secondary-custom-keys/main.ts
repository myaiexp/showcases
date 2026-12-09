// Secondary Axes with Custom Keys: descriptive axis keys, positions and titles
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each series is bound to an axis by key; there is no default y axis.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { month: 'Jan', profit: 12, revenue: 180 },
        { month: 'Feb', profit: 15, revenue: 210 },
        { month: 'Mar', profit: 9, revenue: 160 },
        { month: 'Apr', profit: 21, revenue: 260 },
        { month: 'May', profit: 18, revenue: 245 },
      ],
      series: [
        { type: 'bar', xKey: 'month', yKey: 'profit', yKeyAxis: 'profit', yName: 'Profit' },
        { type: 'line', xKey: 'month', yKey: 'revenue', yKeyAxis: 'revenue', yName: 'Revenue' },
      ],
      axes: {
        revenue: { type: 'number', position: 'right', title: { text: 'Revenue ($k)' } },
        profit: { type: 'number', position: 'left', title: { text: 'Profit ($k)' } },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 5) + 0.5) / 5, 0.5));
  }
  return stage.dispose;
}
