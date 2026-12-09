// Style Segments: Value Bands: several y segments colour a line by level
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Blue below 40, amber from 40 to 70, red above 70.' });
  const rand = seeded(8);
  const data = Array.from({ length: 40 }, (_, minute) => ({
    minute,
    temperature: Math.round(50 + 34 * Math.sin(minute / 5) + (rand() - 0.5) * 10),
  }));

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        {
          type: 'line',
          xKey: 'minute',
          yKey: 'temperature',
          yName: 'Temperature (°C)',
          strokeWidth: 3,
          marker: { enabled: false },
          segmentation: {
            key: 'y',
            segments: [
              { stop: 40, stroke: '#4aa3ff' },
              { start: 40, stop: 70, stroke: '#ffb347' },
              { start: 70, stroke: '#ff4d4d' },
            ],
          },
        },
      ],
      axes: { x: { type: 'number', nice: false }, y: { type: 'number' } },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 20) + 0.5) / 20, 0.5));
  }
  return stage.dispose;
}
