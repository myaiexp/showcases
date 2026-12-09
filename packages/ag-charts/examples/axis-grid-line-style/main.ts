// Grid Line Style: gridLine.style alternates line styles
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
        { week: 1, sessions: 120 },
        { week: 2, sessions: 160 },
        { week: 3, sessions: 140 },
        { week: 4, sessions: 210 },
        { week: 5, sessions: 190 },
        { week: 6, sessions: 260 },
      ],
      series: [{ type: 'line', xKey: 'week', yKey: 'sessions', yName: 'Sessions' }],
      axes: {
        x: { type: 'number', nice: false },
        y: {
          type: 'number',
          // Styles apply to the grid lines in turn and loop round.
          gridLine: {
            style: [
              { stroke: 'gray', lineDash: [10, 5] },
              { stroke: 'lightgray', lineDash: [5, 5] },
            ],
          },
        },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 6) + 0.1) / 5.2, 0.5));
  }
  return stage.dispose;
}
