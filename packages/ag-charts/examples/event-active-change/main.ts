// Active Change Events: activeChange follows the highlighted item
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = [
  { month: 'Jan', orders: 42 },
  { month: 'Feb', orders: 55 },
  { month: 'Mar', orders: 38 },
  { month: 'Apr', orders: 61 },
  { month: 'May', orders: 47 },
];

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Move over the bars.' });
  const note = (text: string) => (stage.preview ? stage.say(text) : stage.log(text));
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      legend: { enabled: false },
      series: [{ type: 'bar', xKey: 'month', yKey: 'orders', yName: 'Orders' }],
      listeners: {
        activeChange: ({ activeItem, datum, source }) =>
          note(activeItem ? `${activeItem.type}: ${datum?.month} (${source})` : `nothing active (${source})`),
      },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(900, (i) => g.move(((i % 5) + 0.5) / 5, 0.8));
  }
  return stage.dispose;
}
