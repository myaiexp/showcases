// SVG renderer
import { Chart } from '@antv/g2';
import { Renderer as SVGRenderer } from '@antv/g-svg';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark', renderer: new SVGRenderer() }));
      chart.options({
        type: 'interval',
        data: [
          { genre: 'Sports', sold: 275 }, { genre: 'Strategy', sold: 115 }, { genre: 'Action', sold: 120 },
          { genre: 'Shooter', sold: 350 }, { genre: 'Other', sold: 150 },
        ],
        encode: { x: 'genre', y: 'sold', color: 'genre' },
        axis: { x: { title: false } },
        legend: false,
        labels: [{ text: 'sold', position: 'top' }],
      });
      await chart.render();
    },
  );

export default mount;
