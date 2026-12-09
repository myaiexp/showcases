// RTL Tooltip with Negative Numbers: LTR marks keep the minus sign in place
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'يناير', growth: 4.5, profit: -12.5 },
  { month: 'فبراير', growth: -3.2, profit: 8 },
  { month: 'مارس', growth: 6.1, profit: -4.4 },
  { month: 'أبريل', growth: -1.4, profit: 15.2 },
];
const LTR = (n: number): string => `‪${n}‬`;

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Compare the two tooltips on a negative bar.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      enableRtl: true,
      data,
      series: [
        // The default tooltip lays out negative numbers correctly.
        { type: 'bar', xKey: 'month', yKey: 'growth', yName: 'النمو', tooltip: { range: 'nearest' } },
        {
          type: 'bar',
          xKey: 'month',
          yKey: 'profit',
          yName: 'الربح',
          tooltip: {
            range: 'nearest',
            renderer: ({ datum }) =>
              `<div style="padding:8px 12px;direction:rtl;font:14px sans-serif">${datum.month}: ${LTR(datum.profit)} kg</div>`,
          },
        },
      ],
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(1 - ((i % 4) + 0.7) / 4, 0.6));
  }
  return stage.dispose;
}
