// Line chart
import { Chart } from '@antv/g2';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rows = (await csv('stocks.csv')).map((r) => ({ ...r, date: new Date(r.date) })); // symbol, date, price
      chart.options({
        type: 'line',
        data: rows,
        encode: { x: 'date', y: 'price', color: 'symbol' },
        scale: { x: { type: 'time' } },
        axis: { x: { title: false }, y: { title: false } },
        style: { lineWidth: 2 },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
