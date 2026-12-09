// Transaction: Add at Index: addIndex picks the slot new items are inserted at
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'New bars are numbered in the order they are added.' });
  const rand = seeded(8);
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

  /** Inserts one item at `index` (or at the end when undefined) with a single transaction. */
  const insert = (index: number | undefined) => {
    const item = makeItem();
    if (index === undefined) items.push(item);
    else items.splice(index, 0, item);
    void chart.applyTransaction({ add: [item], addIndex: index });
    if (!stage.preview) stage.say(`add: [${item.category}], addIndex: ${index ?? 'omitted (the end)'}`);
    if (items.length > 9) {
      const removed = items.splice(0, 4);
      void chart.applyTransaction({ remove: removed });
    }
  };
  stage.button('Add at index 0', { onClick: () => insert(0) });
  stage.button('Add at index 2', { onClick: () => insert(2) });
  stage.button('Add at the end', { onClick: () => insert(undefined) });
  if (stage.preview) stage.every(800, (i) => insert([0, 2, undefined][i % 3]));
  return stage.dispose;
}
