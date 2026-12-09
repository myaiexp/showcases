// Tooltips on Captions and Legend: title and legend items have tooltips too
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', web: 310, store: 190 },
  { quarter: 'Q2', web: 360, store: 175 },
  { quarter: 'Q3', web: 420, store: 168 },
  { quarter: 'Q4', web: 510, store: 160 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover the title, then a legend item.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      title: { text: 'Sales by channel', tooltip: { text: 'Quarterly sales, web against stores' } },
      data,
      series: [
        { type: 'bar', xKey: 'quarter', yKey: 'web', yName: 'Web' },
        { type: 'bar', xKey: 'quarter', yKey: 'store', yName: 'Store' },
      ],
      legend: { item: { tooltip: { text: 'Click to hide this channel' } } },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1000, (i) => g.move(((i % 4) + 0.5) / 4, 0.6));
  }
  return stage.dispose;
}
