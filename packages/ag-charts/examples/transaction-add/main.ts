// Transaction: Add Items: applyTransaction with add appends, no resend
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Each button sends one transaction; the chart is not given a new array.' });
  const rand = seeded(3);
  let n = 0;
  const makeItem = () => ({ category: `Item ${++n}`, value: Math.round(15 + rand() * 80) });
  const items = Array.from({ length: 4 }, makeItem);

  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data: items,
      series: [{ type: 'bar', xKey: 'category', yKey: 'value', yName: 'Value' }],
      axes: { y: { type: 'number', min: 0, max: 100 } },
    }),
  );

  const add = (count: number) => {
    const added = Array.from({ length: count }, makeItem);
    items.push(...added);
    void chart.applyTransaction({ add: added });
    if (!stage.preview) stage.say(`applyTransaction({ add }) with ${count} item${count === 1 ? '' : 's'}: ${items.length} in the chart`);
  };
  const trim = (count: number) => {
    const removed = items.splice(0, count);
    void chart.applyTransaction({ remove: removed });
    if (!stage.preview) stage.say(`applyTransaction({ remove }) with ${count} items: ${items.length} left`);
  };
  stage.button('Add 1 item', { onClick: () => add(1) });
  stage.button('Add 5 items', { onClick: () => add(5) });
  stage.button('Remove first 5', { onClick: () => trim(Math.min(5, items.length)) });
  if (!stage.preview) stage.say('applyTransaction({ add })');
  if (stage.preview) stage.every(700, () => (items.length >= 10 ? trim(6) : add(1)));
  return stage.dispose;
}
