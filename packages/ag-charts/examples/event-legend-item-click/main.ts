// Legend Item Click Events: legendItemClick and legendItemDoubleClick
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { quarter: 'Q1', web: 310, store: 190, partner: 80 },
  { quarter: 'Q2', web: 360, store: 175, partner: 95 },
  { quarter: 'Q3', web: 420, store: 168, partner: 110 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Click and double-click legend items.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: ['web', 'store', 'partner'].map((yKey) => ({ type: 'bar' as const, xKey: 'quarter', yKey, yName: yKey })),
      legend: {
        listeners: {
          legendItemClick: ({ itemId, visible }) => note(`click ${String(itemId)} (visible: ${visible})`),
          legendItemDoubleClick: ({ itemId }) => note(`double click ${String(itemId)}`),
        },
      },
    }),
  );
  if (stage.preview) {
    // Legend items are outside the series area, so the card clicks the legend's accessibility buttons.
    stage.every(1500, (i) => {
      const items = stage.root.querySelectorAll<HTMLElement>('.ag-charts-proxy-legend-toolbar button');
      items[i % Math.max(1, items.length)]?.click();
    });
  }
  void chart;
  return stage.dispose;
}
