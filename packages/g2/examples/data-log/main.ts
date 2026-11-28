// The log transform prints the rows that reach it (here after slice) to the browser console and passes them on unchanged, a debugging aid inside a transform...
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
      const letters = await csv('alphabet.csv');

      chart.options({
        type: 'interval',
        data: {
          type: 'inline',
          value: letters,
          transform: [
            { type: 'slice', start: 0, end: 12 },
            // Open the console: the 12 rows left by slice are printed here, before filter runs.
            ...(stage.preview ? [] : [{ type: 'log' }]),
            { type: 'filter', callback: (d: any) => d.frequency > 0.01 },
          ],
        },
        encode: { x: 'letter', y: 'frequency', color: 'letter' },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
