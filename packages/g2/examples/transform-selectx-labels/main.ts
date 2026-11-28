// Each index line labelled at its last point
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const indices = await csv('indices.csv');

      chart.options({
        type: 'view',
        data: indices,
        paddingRight: 70,
        children: [
          { type: 'line', encode: { x: 'Date', y: 'Close', color: 'Symbol' } },
          {
            type: 'text',
            encode: { x: 'Date', y: 'Close', series: 'Symbol', color: 'Symbol', text: 'Symbol' },
            transform: [{ type: 'selectX', selector: 'last' }],
            style: { textAlign: 'start', dx: 6, fontWeight: 'bold' },
            tooltip: false,
          },
        ],
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
