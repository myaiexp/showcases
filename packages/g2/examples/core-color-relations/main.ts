// Specific values pinned to colors on top of a palette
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
      const stocks = await csv('stocks.csv');

      chart.options({
        type: 'line',
        data: stocks,
        encode: { x: (d: any) => new Date(d.date), y: 'price', color: 'symbol' },
        scale: { color: { relations: [['GOOG', '#ff6b6b'], [(d: string) => d === 'AAPL', '#ffd43b']] } },
        style: { lineWidth: 1.5 },
      });
      await chart.render();
    },
  );

export default mount;
