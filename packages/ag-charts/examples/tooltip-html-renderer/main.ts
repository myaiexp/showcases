// Custom HTML Tooltip: a renderer that returns a whole HTML string
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', sold: 340 },
  { month: 'Feb', sold: 420 },
  { month: 'Mar', sold: 380 },
  { month: 'Apr', sold: 510 },
  { month: 'May', sold: 470 },
  { month: 'Jun', sold: 590 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a column for the custom tooltip.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [
        {
          type: 'bar',
          xKey: 'month',
          yKey: 'sold',
          tooltip: {
            renderer: (params) =>
              `<div style="padding:8px 12px;border-radius:6px;color:#111;background:${params.fill};font:600 14px sans-serif">` +
              `${params.datum[params.xKey]}&nbsp;&#10172;&nbsp;${params.datum[params.yKey].toFixed(0)} sold</div>`,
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
