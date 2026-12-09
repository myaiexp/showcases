// Customising Axes: the axes dictionary keyed x and y
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Only the options that change are written; the rest are defaults.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { region: 'North', sales: 41200 },
        { region: 'South', sales: 28800 },
        { region: 'East', sales: 53100 },
        { region: 'West', sales: 36400 },
      ],
      series: [{ type: 'bar', xKey: 'region', yKey: 'sales' }],
      axes: {
        x: { type: 'category', label: { fontSize: 15 } },
        y: { type: 'number', title: { text: 'Sales (USD)' } },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 4) + 0.5) / 4, 0.6));
  }
  return stage.dispose;
}
