// Area chart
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
      const data = (await csv('aapl.csv')).map((d) => ({ ...d, date: new Date(d.date) }));
      chart.options({
        type: 'view',
        data,
        encode: { x: 'date', y: 'close' },
        axis: { x: { title: false }, y: { title: false } },
        children: [
          { type: 'area', style: { fill: 'l(270) 0:#0b1220 0.5:#2a6fb0 1:#5cc8ff', fillOpacity: 0.7 } },
          { type: 'line', style: { lineWidth: 2 } },
        ],
      });
      await chart.render();
    },
  );

export default mount;
