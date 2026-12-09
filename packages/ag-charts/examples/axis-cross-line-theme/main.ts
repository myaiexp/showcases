// Cross Lines in a Theme: theme overrides style every cross line on number axes
import { AgCharts } from 'ag-charts-community';
import type { MountContext } from '@/types.ts';
import { ghost } from '../../shared/ghost.ts';
import { createStage } from '../../shared/stage.ts';

export default function mount(el: HTMLElement, ctx: MountContext) {
  const stage = createStage(el, ctx, { hint: 'Neither cross line sets a colour: both come from the theme.' });

  stage.own(
    AgCharts.create({
      ...stage.options,
      theme: {
        baseTheme: 'ag-default-dark',
        overrides: {
          common: {
            axes: {
              number: {
                crossLines: {
                  // Every cross line on a number axis.
                  strokeWidth: 2,
                  // Line cross lines only, then range cross lines only.
                  line: { stroke: '#d62728', lineDash: [4, 4] },
                  range: { fill: '#7290C4', fillOpacity: 0.2 },
                },
              },
            },
          },
        },
      },
      data: [
        { day: 'Mon', load: 52 },
        { day: 'Tue', load: 68 },
        { day: 'Wed', load: 81 },
        { day: 'Thu', load: 74 },
        { day: 'Fri', load: 59 },
      ],
      series: [{ type: 'bar', xKey: 'day', yKey: 'load', yName: 'Load (%)' }],
      axes: {
        y: {
          type: 'number',
          crossLines: [
            { type: 'line', value: 80, label: { text: 'Limit' } },
            { type: 'range', range: [40, 60], label: { text: 'Comfort zone' } },
          ],
        },
      },
    }),
  );

  if (stage.preview) {
    const pointer = ghost(stage);
    stage.every(800, (i) => pointer.move(((i % 5) + 0.5) / 5, 0.6));
  }
  return stage.dispose;
}
