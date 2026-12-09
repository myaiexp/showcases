// Multi-Donut Chart: two donuts sized with outerRadiusRatio and innerRadiusRatio
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const previous = [
  { asset: 'Stocks', amount: 55000 },
  { asset: 'Bonds', amount: 38000 },
  { asset: 'Cash', amount: 9000 },
];
const current = [
  { asset: 'Stocks', amount: 61000 },
  { asset: 'Bonds', amount: 35000 },
  { asset: 'Cash', amount: 12000 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a ring.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      series: [
        {
          type: 'donut',
          data: previous,
          angleKey: 'amount',
          calloutLabelKey: 'asset',
          outerRadiusRatio: 1,
          innerRadiusRatio: 0.9,
          title: { text: 'Previous Year', showInLegend: true },
        },
        {
          type: 'donut',
          data: current,
          angleKey: 'amount',
          outerRadiusRatio: 0.6,
          innerRadiusRatio: 0.2,
          title: { text: 'Current Year', showInLegend: true },
        },
      ],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(0.5 + (i % 2 ? 0.12 : 0.32) * Math.cos(i), 0.5 + (i % 2 ? 0.12 : 0.32) * Math.sin(i)));
  }
  return stage.dispose;
}
