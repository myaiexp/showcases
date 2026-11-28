// Two cities' temperatures with the area between them shaded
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
      const temps = await csv('temperature-compare.csv'); // date, New York, San Francisco

      chart.options({
        type: 'view',
        data: temps,
        children: [
          {
            type: 'area',
            data: { transform: [{ type: 'fold', fields: ['New York', 'San Francisco'], key: 'city', value: 'temperature' }] },
            encode: { x: 'date', y: 'temperature', color: 'city' },
            transform: [{ type: 'diffY' }],
            style: { opacity: 0.5 },
          },
          { type: 'line', encode: { x: 'date', y: 'San Francisco', shape: 'hvh' }, style: { stroke: '#ddd', lineWidth: 1 } },
        ],
        legend: stage.preview ? false : undefined,
        axis: { y: { title: stage.preview ? false : 'temperature (F)' } },
      });
      await chart.render();
    },
  );

export default mount;
