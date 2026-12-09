// Binding Data to Series: one data array, each series picks its fields by key
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a year to see both series.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      // One array of records for the whole chart.
      data: [
        { year: '2021', women: 25, men: 20 },
        { year: '2022', women: 28, men: 22 },
        { year: '2023', women: 32, men: 24 },
        { year: '2024', women: 35, men: 27 },
      ],
      series: [
        // Both series share xKey, and each plots its own yKey.
        { type: 'bar', xKey: 'year', yKey: 'women', yName: 'Women' },
        { type: 'bar', xKey: 'year', yKey: 'men', yName: 'Men' },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 4) + 0.3) / 4, 0.6));
  }
  return stage.dispose;
}
