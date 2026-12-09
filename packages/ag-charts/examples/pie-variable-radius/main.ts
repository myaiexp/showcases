// Pie with Variable Radius: radiusKey turns a pie into a rose chart
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { asset: 'Stocks', amount: 60000, yield: 6.5 },
  { asset: 'Bonds', amount: 40000, yield: 3.2 },
  { asset: 'Cash', amount: 7000, yield: 1.1 },
  { asset: 'Property', amount: 25000, yield: 5.1 },
  { asset: 'Funds', amount: 18000, yield: 4.4 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a sector for amount and yield.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Amount by angle, yield by radius' },
      data,
      series: [{ type: 'pie', radiusKey: 'yield', radiusName: 'Yield', angleKey: 'amount', angleName: 'Amount', legendItemKey: 'asset' }],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(0.5 + 0.2 * Math.cos(i * 1.3), 0.5 + 0.2 * Math.sin(i * 1.3)));
  }
  return stage.dispose;
}
