// Unit Time Axis: one evenly spaced band for each unit of time
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'February is as wide as March: each month gets one band.' });
  const rainfall = [78, 52, 61, 44, 38, 23, 17, 21, 40, 66, 83, 91];
  // One value per month, so the axis can infer a 'month' unit from the data.
  const data = rainfall.map((rain, month) => ({ month: new Date(2025, month, 1), rain }));

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [{ type: 'bar', xKey: 'month', yKey: 'rain', yName: 'Rainfall (mm)' }],
      axes: {
        x: { type: 'unit-time' },
        y: { type: 'number' },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(700, (i) => pointer.move(((i % 12) + 0.5) / 12, 0.6));
  }
  return stage.dispose;
}
