// Series Focus Order: focusIndex puts the line first for the keyboard
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', volume: 820, price: 12.4 },
  { month: 'Feb', volume: 940, price: 13.1 },
  { month: 'Mar', volume: 780, price: 12.8 },
  { month: 'Apr', volume: 1010, price: 14.2 },
  { month: 'May', volume: 960, price: 13.9 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Tab into the chart: the first focus lands on the line, not the bars.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        { type: 'bar', xKey: 'month', yKey: 'volume', yName: 'Volume' },
        // Lower focusIndex values are focused first.
        { type: 'line', xKey: 'month', yKey: 'price', yName: 'Price', yKeyAxis: 'price', focusIndex: 0 },
      ],
      axes: {
        y: { type: 'number', position: 'left' },
        price: { type: 'number', position: 'right' },
      },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    // The pointer visits the line first, mirroring the focus order.
    stage.every(1000, (i) => g.move(((i % 5) + 0.5) / 5, i % 10 < 5 ? 0.35 : 0.8));
  }
  return stage.dispose;
}
