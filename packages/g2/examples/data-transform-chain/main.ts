// filter, map, sortBy and slice chained in one data.transform array: the eight wettest days, each step feeding the next in order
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
      const weather = await csv('seattle-weather.csv');

      chart.options({
        type: 'interval',
        data: {
          type: 'inline',
          value: weather,
          transform: [
            { type: 'filter', callback: (d: any) => d.precipitation > 0 },
            { type: 'map', callback: (d: any) => ({ ...d, day: d.date.toISOString().slice(0, 10) }) },
            { type: 'sortBy', fields: [['precipitation', false]] },
            { type: 'slice', start: 0, end: 8 },
          ],
        },
        encode: { x: 'day', y: 'precipitation', color: 'weather' },
        axis: { y: { title: 'precipitation (mm)' } },
      });
      await chart.render();
    },
  );

export default mount;
