// Custom Highlight Styles: four highlight style objects on area series
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 8 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'][i]!,
  alpha: 30 + i * 6 + (i % 3) * 5,
  beta: 20 + i * 4 + (i % 2) * 8,
  gamma: 12 + i * 5,
}));
const highlight = {
  // Applies to the item under the pointer.
  highlightedItem: { fill: 'yellow', stroke: 'gold', strokeWidth: 2 },
  // The other items in the hovered series.
  unhighlightedItem: { fill: 'maroon', strokeWidth: 0 },
  // The whole hovered series.
  highlightedSeries: { fill: 'red', stroke: 'maroon', strokeWidth: 2 },
  // Every other series.
  unhighlightedSeries: { opacity: 0.2 },
};

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a marker and look at all four styles.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: ['alpha', 'beta', 'gamma'].map((yKey) => ({
        type: 'area' as const,
        xKey: 'month',
        yKey,
        yName: yKey,
        marker: { enabled: true, size: 9 },
        highlight,
      })),
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 8) + 0.5) / 8, [0.7, 0.45, 0.25][Math.floor(i / 8) % 3]!));
  }
  return stage.dispose;
}
