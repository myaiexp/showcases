// Axis Interval: Values: interval.values lists the exact ticks to show
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Only 50, 88 and 100 are ticks, and only they get grid lines.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { exam: 'Algebra', mark: 62 },
        { exam: 'Biology', mark: 88 },
        { exam: 'Chemistry', mark: 45 },
        { exam: 'Drama', mark: 93 },
        { exam: 'Economics', mark: 74 },
      ],
      series: [{ type: 'bar', xKey: 'exam', yKey: 'mark', yName: 'Mark' }],
      axes: {
        y: {
          type: 'number',
          max: 100,
          // Pass mark, merit and the maximum.
          interval: { values: [50, 88, 100] },
        },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 5) + 0.5) / 5, 0.6));
  }
  return stage.dispose;
}
