// Transaction: dataIdKey: identify items by an id field, not by reference
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

interface Item {
  id: string;
  category: string;
  value: number;
}

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Remove and update only need the id; update replaces the whole item.' });
  const rand = seeded(29);
  let n = 0;
  const makeItem = (): Item => {
    n++;
    return { id: `item-${n}`, category: `Item ${n}`, value: Math.round(20 + rand() * 70) };
  };
  const ids: string[] = [];
  const first = Array.from({ length: 5 }, makeItem);
  ids.push(...first.map((i) => i.id));

  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      // Items are now identified by their `id` field, which must be unique.
      dataIdKey: 'id',
      data: first,
      series: [{ type: 'bar', xKey: 'category', yKey: 'value', yName: 'Value' }],
      axes: { y: { type: 'number', min: 0, max: 100 } },
    }),
  );

  const add = () => {
    const added = [makeItem(), makeItem(), makeItem()];
    ids.push(...added.map((a) => a.id));
    void chart.applyTransaction({ add: added });
    if (!stage.preview) stage.say('add: 3 items');
  };
  const removeLast = () => {
    const id = ids.pop();
    if (!id) return;
    void chart.applyTransaction({ remove: [{ id }] }); // an object with only the id
    if (!stage.preview) stage.say(`remove: [{ id: '${id}' }]`);
  };
  const updateFirst = () => {
    const id = ids[0];
    if (!id) return;
    // A brand new object with the same id replaces the old datum.
    const replacement: Item = { id, category: `Item ${id.split('-')[1]}`, value: Math.round(20 + rand() * 70) };
    void chart.applyTransaction({ update: [replacement] });
    if (!stage.preview) stage.say(`update: new object with id '${id}'`);
  };
  stage.button('Add 3 items', { onClick: add });
  stage.button('Remove last by id', { onClick: removeLast });
  stage.button('Update first by id', { onClick: updateFirst });
  if (stage.preview) stage.every(800, (i) => (i % 5 === 4 ? (ids.length > 6 ? removeLast() : add()) : updateFirst()));
  return stage.dispose;
}
