// A custom data transform turns letter frequencies into each letter's share of the total, ranked from the largest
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
            {
              type: 'custom',
              callback: (rows: any[]) => {
                const total = rows.reduce((s, d) => s + d.frequency, 0);
                return rows
                  .map((d) => ({ ...d, share: d.frequency / total }))
                  .sort((a, b) => b.share - a.share)
                  .map((d, rank) => ({ ...d, rank: rank + 1 }));
              },
            },
          ],
        },
        encode: { x: 'letter', y: 'share', color: 'rank' },
        scale: { color: { palette: 'turbo' } },
        axis: { y: { labelFormatter: '.0%' } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
