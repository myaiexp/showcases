// Unemployment by industry as each industry's share of the total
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
      const jobs = await csv('unemployment-by-industry.csv');

      chart.options({
        type: 'area',
        data: jobs,
        encode: { x: 'date', y: 'unemployed', color: 'industry' },
        transform: [{ type: 'stackY' }, { type: 'normalizeY' }],
        axis: { y: { labelFormatter: '.0%' } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
