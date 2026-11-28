// Cars sorted by cylinder count and then by weight descending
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
      const cars = (await csv('cars2.csv')).filter((d) => d.Cylinders !== 3 && d.Cylinders !== 5).slice(0, 40);

      chart.options({
        type: 'interval',
        data: {
          type: 'inline',
          value: cars,
          transform: [{ type: 'sortBy', fields: ['Cylinders', ['Weight_in_lbs', false]] }],
        },
        encode: { x: 'Name', y: 'Weight_in_lbs', color: 'Cylinders' },
        scale: { color: { type: 'ordinal' } },
        axis: { x: false },
      });
      await chart.render();
    },
  );

export default mount;
