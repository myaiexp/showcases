// Two city columns become one line per city: fold turns the fields into a key column and a value column that color and y can encode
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
      const wide = await csv('temperature-compare.csv'); // date, New York, San Francisco

      chart.options({
        type: 'line',
        data: {
          type: 'inline',
          value: wide,
          transform: [{ type: 'fold', fields: ['New York', 'San Francisco'], key: 'city', value: 'temperature' }],
        },
        encode: { x: 'date', y: 'temperature', color: 'city' },
        axis: { y: { title: 'temperature (F)' } },
      });
      await chart.render();
    },
  );

export default mount;
