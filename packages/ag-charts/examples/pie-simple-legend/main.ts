// Basic Pie Chart: angleKey sizes the sectors, legendItemKey names them
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { asset: 'Stocks', amount: 60000 },
  { asset: 'Bonds', amount: 40000 },
  { asset: 'Cash', amount: 7000 },
  { asset: 'Real estate', amount: 5000 },
  { asset: 'Commodities', amount: 3000 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a sector.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Portfolio composition' },
      data,
      series: [{ type: 'pie', angleKey: 'amount', legendItemKey: 'asset' }],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(0.5 + 0.28 * Math.cos(i), 0.5 + 0.28 * Math.sin(i)));
  }
  return stage.dispose;
}
