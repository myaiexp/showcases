// Item Styler: Markers and Labels: restyle points where one series wins
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Red markers and boxed labels mark months where coal beats nuclear.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      data: [
        { month: 'Jan', coal: 38, nuclear: 31 },
        { month: 'Feb', coal: 33, nuclear: 34 },
        { month: 'Mar', coal: 29, nuclear: 35 },
        { month: 'Apr', coal: 24, nuclear: 33 },
        { month: 'May', coal: 22, nuclear: 29 },
        { month: 'Jun', coal: 31, nuclear: 27 },
        { month: 'Jul', coal: 36, nuclear: 26 },
        { month: 'Aug', coal: 34, nuclear: 28 },
      ],
      series: [
        {
          type: 'line',
          xKey: 'month',
          yKey: 'coal',
          yName: 'Coal',
          marker: {
            itemStyler: ({ datum: { coal, nuclear }, fill, size }) => (coal > nuclear ? { fill: '#f44', size: 15 } : { fill, size }),
          },
          label: {
            enabled: true,
            itemStyler: ({ datum: { coal, nuclear } }) =>
              coal > nuclear ? { fontSize: 12, border: { stroke: '#f44' }, padding: 2 } : { fontSize: 8 },
          },
        },
        { type: 'line', xKey: 'month', yKey: 'nuclear', yName: 'Nuclear' },
      ],
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 8) + 0.5) / 8, 0.5));
  }
  return stage.dispose;
}
