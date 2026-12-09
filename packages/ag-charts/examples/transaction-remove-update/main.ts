// Transaction: Remove and Update: items are matched by object reference
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Update mutates the item first, then reports it to the chart.' });
  const rand = seeded(21);
  let n = 0;
  const makeItem = () => ({ category: `Item ${++n}`, value: Math.round(20 + rand() * 70) });
  const items = Array.from({ length: 6 }, makeItem);

  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data: items,
      series: [{ type: 'bar', xKey: 'category', yKey: 'value', yName: 'Value' }],
      axes: { y: { type: 'number', min: 0, max: 100 } },
    }),
  );

  const update = () => {
    const item = items[Math.floor(rand() * items.length)]!;
    item.value = Math.round(20 + rand() * 70); // mutate in place...
    void chart.applyTransaction({ update: [item] }); // ...then tell the chart
    if (!stage.preview) stage.say(`update: [${item.category}] now ${item.value}`);
  };
  const removeLast = () => {
    const item = items.pop();
    if (!item) return;
    void chart.applyTransaction({ remove: [item] }); // the exact object that is in the data
    if (!stage.preview) stage.say(`remove: [${item.category}]`);
  };
  const addOne = () => {
    const item = makeItem();
    items.push(item);
    void chart.applyTransaction({ add: [item] });
  };
  stage.button('Update a random item', { onClick: update });
  stage.button('Remove last', { onClick: removeLast });
  stage.button('Add one', { onClick: addOne });
  if (stage.preview) stage.every(700, (i) => (i % 4 === 3 ? (items.length > 4 ? removeLast() : addOne()) : update()));
  return stage.dispose;
}
