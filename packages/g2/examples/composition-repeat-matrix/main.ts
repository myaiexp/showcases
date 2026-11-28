// One line chart per measure with repeatMatrix: monthly means for two cities, side by side
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const rows = await csv('weather.csv'); // location, date, precipitation, temp_max, wind …
      const data = rows.map((d) => ({ ...d, month: d.date.getUTCMonth() + 1 }));

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'repeatMatrix',
        theme: 'classicDark',
        data,
        paddingLeft: stage.preview ? 30 : 60,
        paddingBottom: stage.preview ? 20 : 40,
        // Three y fields and one x field: a column of three charts sharing the x axis.
        encode: { y: ['temp_max', 'precipitation', 'wind'], x: 'month' },
        children: [
          {
            type: 'line',
            theme: 'classicDark',
            transform: [{ type: 'groupX', y: 'mean' }],
            encode: { color: 'location' },
            scale: { y: { zero: true } },
            style: { lineWidth: 2 },
            axis: stage.preview ? { y: { title: false }, x: { title: false } } : undefined,
            legend: stage.preview ? false : undefined,
          },
        ],
      });
      await chart.render();
    },
    { height: 620 },
  );

export default mount;
