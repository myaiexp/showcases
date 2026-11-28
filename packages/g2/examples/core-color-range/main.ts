// Letter bars colored from a list you supply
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
      const letters = (await csv('alphabet.csv')).slice(0, 15);

      chart.options({
        type: 'interval',
        data: letters,
        encode: { x: 'letter', y: 'frequency', color: 'letter' },
        axis: { y: { labelFormatter: '.0%' } },
        scale: { color: { type: 'ordinal', range: ['#7593ed', '#95e3b0', '#6c7893', '#e7c450', '#7460eb'] } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
