// Tooltip Pagination: click through overlapping bubbles in one tooltip
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const rand = seeded(11);
const data = Array.from({ length: 36 }, (_, i) => ({
  store: `Store ${i + 1}`,
  footfall: Math.round(30 + rand() * 40),
  basket: Math.round(20 + rand() * 25),
  staff: Math.round(4 + rand() * 20),
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover overlapping bubbles, then click to move through them.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        {
          type: 'bubble',
          xKey: 'footfall',
          xName: 'Footfall',
          yKey: 'basket',
          yName: 'Basket',
          sizeKey: 'staff',
          sizeName: 'Staff',
          labelKey: 'store',
          title: 'Stores',
          maxSize: 46,
          fillOpacity: 0.55,
        },
      ],
      legend: { enabled: false },
      axes: { x: { type: 'number', position: 'bottom', title: { text: 'Footfall' } }, y: { type: 'number', position: 'left', title: { text: 'Basket' } } },
      tooltip: { pagination: true },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(1400, (i) => (i % 2 === 0 ? g.move(0.5, 0.5) : g.click(0.5, 0.5)));
  }
  return stage.dispose;
}
