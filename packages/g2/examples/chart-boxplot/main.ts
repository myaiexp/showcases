// Boxplot chart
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
      chart.options({
        type: 'boxplot',
        data: await csv('morley.csv'), // Expt, Run, Speed
        encode: { x: 'Expt', y: 'Speed' },
        scale: { x: { type: 'band' } },
        style: { boxFill: '#5b8ff9', boxFillOpacity: 0.35, pointStroke: '#f5655d', pointR: 3 },
        axis: { x: { title: 'experiment' } },
      });
      await chart.render();
    },
  );

export default mount;
