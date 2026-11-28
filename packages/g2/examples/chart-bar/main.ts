// Bar chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'interval',
        data: [
          { genre: 'Sports', sold: 275 },
          { genre: 'Strategy', sold: 115 },
          { genre: 'Action', sold: 120 },
          { genre: 'Shooter', sold: 350 },
          { genre: 'Other', sold: 150 },
        ],
        encode: { x: 'genre', y: 'sold', color: 'genre' },
        axis: { x: { title: false } },
        legend: stage.preview ? false : undefined,
        interaction: { elementHighlight: { background: true, region: true } },
      });
      await chart.render();
      if (stage.preview) chart.emit('element:highlight', { data: { data: { genre: 'Shooter' } } });
    },
  );

export default mount;
