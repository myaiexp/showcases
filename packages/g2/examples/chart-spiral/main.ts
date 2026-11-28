// Spiral chart
import { Chart } from '@antv/g2';
import { seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rng = seeded(21);
      const data = ['Product A', 'Product B', 'Product C', 'Product D'].flatMap((category, index) =>
        Array.from({ length: 12 }, (_, m) => ({
          time: '2023-' + String(m + 1).padStart(2, '0'),
          category,
          sales: 80 + index * 5 + rng() * 10,
        })),
      );
      chart.options({
        type: 'interval',
        data,
        coordinate: { type: 'helix', startAngle: Math.PI, endAngle: 5 * Math.PI },
        encode: { x: 'time', y: 'sales', color: 'category' },
        transform: [{ type: 'dodgeX' }],
        scale: { color: { range: ['#5b8ff9', '#5ad8a6', '#fa8c16', '#f5655d'] } },
        style: { fillOpacity: 0.85 },
        legend: stage.preview ? false : undefined,
        axis: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
