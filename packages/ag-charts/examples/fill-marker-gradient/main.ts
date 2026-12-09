// Marker Fills: gradient fills on line markers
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
        { week: 'W1', visits: 320 },
        { week: 'W2', visits: 410 },
        { week: 'W3', visits: 380 },
        { week: 'W4', visits: 520 },
        { week: 'W5', visits: 490 },
        { week: 'W6', visits: 610 },
      ],
      series: [
        {
          type: 'line',
          xKey: 'week',
          yKey: 'visits',
          yName: 'Visits',
          marker: {
            shape: 'circle',
            size: 22,
            stroke: '#ffffff',
            strokeWidth: 2,
            // The same fill objects a series takes.
            fill: { type: 'gradient', colorStops: [{ color: '#70C1FF' }, { color: '#D16BA5' }] },
          },
        },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 6) + 0.5) / 6, 0.5));
  }
  return stage.dispose;
}
