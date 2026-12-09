// Cross Lines: Line and Range: a value line on y and a category range on x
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
        { month: 'Jan', temp: 4 }, { month: 'Feb', temp: 5 }, { month: 'Mar', temp: 8 }, { month: 'Apr', temp: 11 },
        { month: 'May', temp: 15 }, { month: 'Jun', temp: 19 }, { month: 'Jul', temp: 22 }, { month: 'Aug', temp: 21 },
        { month: 'Sep', temp: 17 }, { month: 'Oct', temp: 12 }, { month: 'Nov', temp: 7 }, { month: 'Dec', temp: 4 },
      ],
      series: [{ type: 'bar', xKey: 'month', yKey: 'temp', yName: 'Mean temperature (°C)' }],
      axes: {
        y: {
          type: 'number',
          // A line at one value.
          crossLines: [{ type: 'line', value: 11, stroke: '#ff6b6b', lineDash: [6, 4] }],
        },
        x: {
          type: 'category',
          // A range between two categories.
          crossLines: [{ type: 'range', range: ['Jun', 'Sep'], fill: '#f5d76e', fillOpacity: 0.15 }],
        },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 12) + 0.5) / 12, 0.6));
  }
  return stage.dispose;
}
