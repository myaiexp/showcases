// Category Axis: one evenly spaced band per distinct value
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Every product gets the same width, whatever its value.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { product: 'Espresso', cups: 410 },
        { product: 'Flat white', cups: 360 },
        { product: 'Cortado', cups: 95 },
        { product: 'Filter', cups: 150 },
        { product: 'Mocha', cups: 120 },
        { product: 'Chai latte', cups: 80 },
      ],
      series: [{ type: 'bar', xKey: 'product', yKey: 'cups', yName: 'Cups sold' }],
      axes: {
        x: { type: 'category', title: { text: 'Drink' } },
        y: { type: 'number' },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 6) + 0.5) / 6, 0.6));
  }
  return stage.dispose;
}
