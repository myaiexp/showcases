// Link mark with arrows
import { Chart } from '@antv/g2';
import { json } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'link',
        data: await json('metros.json'),
        encode: {
          x: ['POP_1980', 'POP_2015'],
          y: ['R90_10_1980', 'R90_10_2015'],
          color: (d: any) => d.R90_10_2015 - d.R90_10_1980,
        },
        scale: { x: { type: 'log' } },
        style: { arrow: true, arrowSize: 6 },
        axis: { x: { labelFormatter: '~s', title: 'population' }, y: { title: 'inequality (90/10)' } },
        legend: false,
        tooltip: { title: { channel: 'color' } },
      });
      await chart.render();
    },
  );

export default mount;
