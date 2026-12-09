// Tooltip Renderer Content: a renderer returns heading, title and data
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', sweaters: 42.3 },
  { month: 'Feb', sweaters: 55.8 },
  { month: 'Mar', sweaters: 38.1 },
  { month: 'Apr', sweaters: 61.4 },
  { month: 'May', sweaters: 47.9 },
  { month: 'Jun', sweaters: 52.2 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a bar to see the rebuilt tooltip.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [
        {
          type: 'bar',
          xKey: 'month',
          yKey: 'sweaters',
          yName: 'Sweaters Made',
          tooltip: {
            renderer: ({ datum, xKey, yKey, yName }) => ({
              heading: 'Clothing Production',
              title: (yName ?? yKey).toUpperCase(),
              data: [{ label: String(datum[xKey]), value: datum[yKey].toFixed(1) }],
            }),
          },
        },
      ],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 6) + 0.5) / 6, 0.8));
  }
  return stage.dispose;
}
