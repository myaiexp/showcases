// Style Segments: Actual and Forecast: a dashed stroke from a start date
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Solid for 2024, dashed for the 2025 forecast.' });
  const rand = seeded(23);
  const data = Array.from({ length: 24 }, (_, i) => ({
    date: new Date(2024, i, 1),
    value: Math.round(100 + i * 4 + (rand() - 0.5) * 16),
  }));

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        {
          type: 'line',
          xKey: 'date',
          yKey: 'value',
          yName: 'Subscribers (k)',
          segmentation: {
            key: 'x', // segment along the x axis
            segments: [
              // From 1 January 2025 to the end of the axis.
              { start: new Date('2025-01-01'), lineDash: [5, 10], stroke: '#f5d76e' },
            ],
          },
        },
      ],
      axes: { x: { type: 'time', label: { format: '%b %Y' } }, y: { type: 'number' } },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 12) + 0.5) / 12 + (i % 24 >= 12 ? 0.5 : 0) * 0.98, 0.5));
  }
  return stage.dispose;
}
