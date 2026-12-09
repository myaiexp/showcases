// Style Segments: Above and Below Zero: segmentation along the y axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const rand = seeded(19);
  let v = 4;
  const data = Array.from({ length: 30 }, (_, i) => {
    v += (rand() - 0.5) * 9;
    return { date: new Date(2025, 0, 1 + i * 7), variance: Math.round(v * 10) / 10 };
  });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        {
          type: 'area',
          xKey: 'date',
          yKey: 'variance',
          yName: 'Budget variance',
          strokeWidth: 2,
          fillOpacity: 0.3,
          fill: 'green', // used for the series, and the segments that do not override it
          stroke: 'green',
          segmentation: {
            key: 'y', // segment along the y axis
            segments: [
              // From the bottom of the domain up to 0.
              { stop: 0, fill: 'red', stroke: 'red' },
            ],
          },
        },
      ],
      axes: { x: { type: 'time' }, y: { type: 'number' } },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 15) + 0.5) / 15, 0.5));
  }
  return stage.dispose;
}
