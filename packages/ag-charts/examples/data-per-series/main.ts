// Per-Series Data: each series declares its own data array
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a year: each bar comes from its own array.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      // No chart-level data: a series with its own `data` ignores it anyway.
      series: [
        {
          type: 'bar',
          data: [
            { year: '2021', women: 25 },
            { year: '2022', women: 28 },
            { year: '2023', women: 32 },
          ],
          xKey: 'year',
          yKey: 'women',
          yName: 'Women',
        },
        {
          type: 'bar',
          data: [
            { year: '2021', men: 20 },
            { year: '2022', men: 22 },
            { year: '2023', men: 24 },
          ],
          xKey: 'year',
          yKey: 'men',
          yName: 'Men',
        },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 3) + 0.3) / 3, 0.6));
  }
  return stage.dispose;
}
