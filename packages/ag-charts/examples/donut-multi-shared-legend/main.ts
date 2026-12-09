// Multi-Donut Shared Legend: matching legendItemKey toggles both rings
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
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
  const stage = createStage(el, ctx, { hint: 'Click a legend item to remove that asset from both rings.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      series: [
        { type: 'donut', data: previous, angleKey: 'amount', calloutLabelKey: 'asset', legendItemKey: 'asset', outerRadiusRatio: 1, innerRadiusRatio: 0.9 },
        { type: 'donut', data: current, angleKey: 'amount', legendItemKey: 'asset', showInLegend: false, outerRadiusRatio: 0.6, innerRadiusRatio: 0.2 },
      ],
    }),
  );
  return stage.dispose;
}
