// Transaction: Combined Operations: add, remove and update in one call
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'One transaction is processed as add, then remove, then update.' });
  const rand = seeded(17);
  let n = 0;
  const makeItem = () => ({ category: `Item ${++n}`, value: Math.round(20 + rand() * 70) });
  const items = Array.from({ length: 8 }, makeItem);

  const chart = stage.own(
    AgCharts.create({
      ...stage.options,
      data: items,
      series: [{ type: 'bar', xKey: 'category', yKey: 'value', yName: 'Value' }],
      axes: { y: { type: 'number', min: 0, max: 100 } },
    }),
  );

  const combined = () => {
    const added = [makeItem(), makeItem()];
    const removed = items.splice(0, 2);
    const changed = items[Math.floor(rand() * items.length)]!;
    changed.value = Math.round(20 + rand() * 70);
    items.push(...added);
    if (!stage.preview) stage.say(`add ${added.map((a) => a.category).join(', ')}; remove ${removed.map((r) => r.category).join(', ')}; update ${changed.category}`);
    // applyTransaction returns a promise that resolves once the change has rendered.
    void chart.applyTransaction({ add: added, remove: removed, update: [changed] }).then(() => stage.log('transaction rendered'));
  };
  stage.button('Apply combined transaction', { onClick: combined });
  if (stage.preview) stage.every(1100, combined);
  return stage.dispose;
}
