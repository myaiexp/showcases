// Apple closing prices with an exponential moving average over the faint raw line
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const prices = await csv('aapl.csv');
      const draw = (alpha: number) => {
        chart.options({
          type: 'view',
          children: [
            { type: 'line', data: prices, encode: { x: 'date', y: 'close' }, style: { opacity: 0.35, lineWidth: 1 } },
            {
              type: 'line',
              data: { type: 'inline', value: prices, transform: [{ type: 'ema', field: 'close', alpha, as: 'emaClose' }] },
              encode: { x: 'date', y: 'emaClose' },
              style: { stroke: '#ffb020', lineWidth: 2 },
            },
          ],
        });
        return chart.render();
      };
      if (stage.bar) slider(stage.bar, 'alpha', [0, 0.99, 0.01], 0.9, (v) => void draw(v));
      await draw(0.9);
    },
  );

export default mount;
