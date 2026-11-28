// Bars and a line sharing one view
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
      const letters = (await csv('alphabet.csv')).slice(0, 14);

      chart.options({
        type: 'view',
        data: letters,
        encode: { x: 'letter', y: 'frequency' },
        scale: { y: { nice: true } },
        axis: { y: { labelFormatter: '.0%' } },
        children: [
          { type: 'interval', style: { fillOpacity: 0.6 } },
          { type: 'line', style: { stroke: '#ffd43b', lineWidth: 2 } },
          { type: 'point', style: { fill: '#ffd43b' }, tooltip: false },
        ],
      });
      await chart.render();
    },
  );

export default mount;
