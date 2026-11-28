// Violin plot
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
        type: 'view',
        data: await json('species.json'), // species, x (measurement), y
        children: [
          {
            type: 'density',
            data: { transform: [{ type: 'kde', field: 'y', groupBy: ['x', 'species'] }] },
            encode: { x: 'x', y: 'y', series: 'species', color: 'species', size: 'size' },
            tooltip: false,
          },
          {
            type: 'boxplot',
            encode: { x: 'x', y: 'y', series: 'species', color: 'species', shape: 'violin' },
            style: { opacity: 0.5, strokeOpacity: 0.5, point: false },
          },
        ],
        axis: { x: { title: false } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
