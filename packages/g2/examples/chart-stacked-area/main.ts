// Stacked area chart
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
      const data = (await csv('unemployment-by-industry.csv')).map((d) => ({ ...d, date: new Date(d.date) }));
      chart.options({
        type: 'area',
        data,
        encode: { x: 'date', y: 'unemployed', color: 'industry' },
        transform: [{ type: 'stackY' }],
        axis: { x: { title: false }, y: { title: false, labelFormatter: '~s' } },
        legend: stage.preview ? false : { color: { position: 'right' } },
      });
      await chart.render();
    },
  );

export default mount;
