// Density shapes and violin boxplots layered in a polar coordinate, one spoke per measurement
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const species = await json('species.json');

      chart.options({
        type: 'view',
        data: species,
        coordinate: { type: 'polar' },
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
      });
      await chart.render();
    },
  );

export default mount;
