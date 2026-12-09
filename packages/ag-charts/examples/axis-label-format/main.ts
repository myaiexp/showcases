// Axis Label Format Strings: label.format on a time axis and a number axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Both axes are formatted by strings, not callbacks.' });
  const prices = [9.5, 12.25, 11, 14.75, 13.4, 17.9, 16.2, 19.05];
  const data = prices.map((price, i) => ({ date: new Date(2025, i * 2, 1), price }));

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [{ type: 'line', xKey: 'date', yKey: 'price', yName: 'Price' }],
      axes: {
        // strftime directives: short month name and full year.
        x: { type: 'time', label: { format: '%b %Y' } },
        // A dollar sign, zero padding to width 6, and two decimals.
        y: { type: 'number', label: { format: '$#{0>6.2f}' } },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 8) + 0.1) / 7.6, 0.5));
  }
  return stage.dispose;
}
