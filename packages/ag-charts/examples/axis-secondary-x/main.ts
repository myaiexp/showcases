// Secondary X Axis: xKeyAxis gives a series its own x scale
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { normal, seeded } from '../../shared/data.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Blue points read against the bottom axis, orange against the top one.' });
  const rand = seeded(14);
  const metric = Array.from({ length: 24 }, () => ({ celsius: Math.round(normal(rand, 20, 6) * 10) / 10, comfort: Math.round(normal(rand, 55, 12)) }));
  const imperial = Array.from({ length: 24 }, () => ({ fahrenheit: Math.round(normal(rand, 70, 12)), comfort: Math.round(normal(rand, 40, 10)) }));

  stage.own(
    AgCharts.create({
      ...stage.options,
      series: [
        { type: 'scatter', data: metric, xKey: 'celsius', yKey: 'comfort', yName: 'Indoor (°C)', size: 8 },
        // A new x axis name: its own scale along the top.
        { type: 'scatter', data: imperial, xKey: 'fahrenheit', yKey: 'comfort', yName: 'Outdoor (°F)', xKeyAxis: 'xTop', size: 8 },
      ],
      axes: {
        x: { type: 'number', position: 'bottom', title: { text: '°C' } },
        xTop: { type: 'number', position: 'top', title: { text: '°F' } },
        y: { type: 'number', title: { text: 'Comfort score' } },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(900, (i) => pointer.move(0.2 + 0.15 * (i % 5), 0.3 + 0.12 * ((i * 2) % 5)));
  }
  return stage.dispose;
}
