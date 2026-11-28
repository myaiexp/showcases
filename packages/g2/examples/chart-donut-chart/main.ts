// Donut chart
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
          { genre: 'Sports', sold: 27500 },
          { genre: 'Strategy', sold: 11500 },
          { genre: 'Action', sold: 6000 },
          { genre: 'Shooter', sold: 3500 },
          { genre: 'Other', sold: 1500 },
        ],
        transform: [{ type: 'stackY' }],
        coordinate: { type: 'theta', innerRadius: 0.5 },
        encode: { y: 'sold', color: 'genre' },
        legend: stage.preview ? false : { color: { position: 'bottom', layout: { justifyContent: 'center' } } },
        labels: [
          { text: 'genre', style: { fontWeight: 'bold', fontSize: stage.preview ? 9 : 12 } },
          {
            text: (d: any, _i: number, data: any[]) => ((d.sold / data.reduce((a, c) => a + c.sold, 0)) * 100).toFixed(1) + '%',
            style: { fontSize: 10, dy: 12 },
          },
        ],
      });
      await chart.render();
    },
  );

export default mount;
