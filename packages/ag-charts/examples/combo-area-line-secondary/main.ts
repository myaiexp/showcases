// Area and Line Combination: an area and a line on a secondary axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

const data = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i]!,
  volume: Math.round(300 + 120 * Math.sin(i / 2) + i * 15),
  price: Math.round((12 + 3 * Math.cos(i / 3) + i * 0.2) * 10) / 10,
}));

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Hover a month: both series report.' });
  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [
        { type: 'area', xKey: 'month', yKey: 'volume', yName: 'Volume', fillOpacity: 0.5 },
        { type: 'line', xKey: 'month', yKey: 'price', yName: 'Price', yKeyAxis: 'price', marker: { size: 7 } },
      ],
      axes: {
        x: { type: 'category', position: 'bottom' },
        y: { type: 'number', position: 'left', title: { text: 'Volume' } },
        price: { type: 'number', position: 'right', title: { text: 'Price' } },
      },
    }),
  );
  if (stage.preview) {
    const g = ghost(stage);
    stage.every(900, (i) => g.move(((i % 12) + 0.5) / 12, 0.4));
  }
  return stage.dispose;
}
