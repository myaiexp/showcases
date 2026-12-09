// Quick Start Bar: the smallest chart, data plus one bar series
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar for its value.' });

  // The only required options: data records and a series naming the fields to plot.
  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { month: 'Jan', iceCreamSales: 162000 },
        { month: 'Mar', iceCreamSales: 302000 },
        { month: 'May', iceCreamSales: 800000 },
        { month: 'Jul', iceCreamSales: 1254000 },
        { month: 'Sep', iceCreamSales: 950000 },
        { month: 'Nov', iceCreamSales: 200000 },
      ],
      series: [{ type: 'bar', xKey: 'month', yKey: 'iceCreamSales' }],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 6) + 0.5) / 6, 0.7));
  }
  return stage.dispose;
}
