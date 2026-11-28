// Horsepower by cylinder count with the points jittered vertically inside each row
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
      const cars = (await csv('cars2.csv')).filter((d) => d.Horsepower != null);

      chart.options({
        type: 'point',
        data: cars,
        encode: { x: 'Horsepower', y: 'Cylinders', color: 'Cylinders' },
        transform: [{ type: 'sortY' }, { type: 'jitterY' }],
        scale: { y: { type: 'point' }, color: { type: 'ordinal' } },
        style: { fillOpacity: 0.7 },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
