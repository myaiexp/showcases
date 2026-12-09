// Text Inside a Donut: innerLabels and innerCircle fill the hole
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { fund: 'Equity', amount: 52000 },
  { fund: 'Income', amount: 31000 },
  { fund: 'Reserve', amount: 17000 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a sector.' });
  const total = data.reduce((sum, d) => sum + d.amount, 0);
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        {
          type: 'donut',
          angleKey: 'amount',
          legendItemKey: 'fund',
          innerRadiusRatio: 0.7,
          innerLabels: [
            { text: 'Total Investment', fontWeight: 'bold' },
            { text: '$' + total.toLocaleString('en-US'), spacing: 4, fontSize: 34, color: '#7be08f' },
          ],
          innerCircle: { fill: '#1d3a2a' },
        },
      ],
    }),
  );
  return stage.dispose;
}
