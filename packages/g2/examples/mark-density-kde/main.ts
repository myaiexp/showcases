// Density mark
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
        type: 'density',
        data: { value: await json('species.json'), transform: [{ type: 'kde', field: 'y', groupBy: ['x', 'species'] }] },
        encode: { x: 'x', y: 'y', color: 'species', size: 'size', series: 'species' },
        tooltip: false,
        axis: { x: { title: false } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
