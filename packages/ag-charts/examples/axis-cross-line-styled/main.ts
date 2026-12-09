// Cross Lines: Styling: a labelled, filled range over a time axis
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx);
  const rand = seeded(10);
  let price = 40;
  const data = Array.from({ length: 12 }, (_, month) => {
    price += (rand() - 0.4) * 8 + (month > 3 && month < 7 ? 6 : 0);
    return { date: new Date(2019, month, 1), price: Math.round(price * 10) / 10 };
  });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data,
      series: [{ type: 'line', xKey: 'date', yKey: 'price', yName: 'Price' }],
      axes: {
        x: {
          type: 'time',
          crossLines: [
            {
              type: 'range',
              range: [new Date(2019, 4, 1), new Date(2019, 6, 1)],
              strokeWidth: 0,
              fill: '#7290C4',
              fillOpacity: 0.4,
              label: { text: 'Price Peak', placement: 'top', fontSize: 14 },
            },
          ],
        },
        y: { type: 'number' },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 12) + 0.2) / 11.4, 0.5));
  }
  return stage.dispose;
}
