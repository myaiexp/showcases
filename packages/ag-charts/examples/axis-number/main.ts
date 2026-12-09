// Number Axis: continuous values laid out in proportion to their size
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Points sit where their value says: the spacing is uneven.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { altitude: 0, boilingPoint: 100.0 },
        { altitude: 300, boilingPoint: 99.0 },
        { altitude: 1000, boilingPoint: 96.7 },
        { altitude: 1100, boilingPoint: 96.4 },
        { altitude: 3000, boilingPoint: 90.0 },
        { altitude: 5400, boilingPoint: 82.0 },
        { altitude: 8850, boilingPoint: 71.0 },
      ],
      series: [{ type: 'line', xKey: 'altitude', yKey: 'boilingPoint', yName: 'Boiling point (°C)' }],
      axes: {
        x: { type: 'number', title: { text: 'Altitude (m)' } },
        y: { type: 'number', title: { text: '°C' } },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move([0, 0.03, 0.11, 0.12, 0.34, 0.61, 1][i % 7]!, 0.5));
  }
  return stage.dispose;
}
