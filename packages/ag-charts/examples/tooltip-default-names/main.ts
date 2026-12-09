// Default Tooltip Names: yName replaces the key in the tooltip
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', sweaters: 42, hats_made: 18 },
  { month: 'Feb', sweaters: 55, hats_made: 24 },
  { month: 'Mar', sweaters: 38, hats_made: 31 },
  { month: 'Apr', sweaters: 61, hats_made: 22 },
  { month: 'May', sweaters: 47, hats_made: 35 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a column: the tooltip lists "Sweaters Made" and the raw key hats_made.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Clothing production' },
      data,
      series: [
        // yName is shown in the tooltip and the legend.
        { type: 'bar', xKey: 'month', yKey: 'sweaters', yName: 'Sweaters Made', stacked: true },
        // No yName: the tooltip falls back to the key.
        { type: 'bar', xKey: 'month', yKey: 'hats_made', stacked: true },
      ],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 5) + 0.5) / 5, 0.7));
  }
  return stage.dispose;
}
