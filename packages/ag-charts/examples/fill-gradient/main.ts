// Gradient Fill: colorStops blended along each bar
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { product: 'Tea', units: 38 },
        { product: 'Coffee', units: 64 },
        { product: 'Cocoa', units: 29 },
        { product: 'Juice', units: 51 },
        { product: 'Water', units: 72 },
      ],
      series: [
        {
          type: 'bar',
          xKey: 'product',
          yKey: 'units',
          yName: 'Units',
          fill: {
            type: 'gradient',
            // Each colour holds until its stop; the last one runs to the end.
            colorStops: [
              { color: '#70C1FF', stop: 0.1 },
              { color: '#FFD86F', stop: 0.3 },
              { color: '#FF9A60', stop: 0.5 },
              { color: '#D16BA5' },
            ],
          },
        },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(((i % 5) + 0.5) / 5, 0.7));
  }
  return stage.dispose;
}
