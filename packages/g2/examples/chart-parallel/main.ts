// Parallel coordinates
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
      const cars = (await csv('cars3.csv')).filter((d) => Object.values(d).every((v) => v != null));
      chart.options({
        type: 'line',
        data: cars,
        coordinate: { type: 'parallel' },
        encode: {
          position: ['economy (mpg)', 'cylinders', 'displacement (cc)', 'power (hp)', 'weight (lb)', '0-60 mph (s)', 'year'],
          color: 'weight (lb)',
        },
        style: { lineWidth: 1.5, strokeOpacity: 0.4 },
        scale: { color: { palette: 'turbo' } },
        legend: false,
        // A parallel chart has one axis per field, named position, position1, position2…
        axis: stage.preview ? Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((i) => [`position${i || ''}`, false])) : undefined,
      });
      await chart.render();
    },
  );

export default mount;
