// Small multiples round a circle with facetCircle: one bar chart per month on a ring
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const rows = await csv('seattle-weather.csv');
      // Count the days of each weather type in each month, over all four years.
      const counts = new Map<string, number>();
      for (const d of rows) {
        const key = `${months[d.date.getUTCMonth()]}|${d.weather}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      const data = [...counts].map(([key, days]) => {
        const [month, weather] = key.split('|');
        return { month, weather, days };
      });

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'facetCircle',
        theme: 'classicDark',
        data,
        // position names the field whose values are spread round the circle.
        encode: { position: 'month' },
        children: [
          {
            type: 'interval',
            theme: 'classicDark',
            encode: { x: 'weather', y: 'days', color: 'weather' },
            scale: { x: { domain: ['sun', 'drizzle', 'rain', 'fog', 'snow'] } },
            legend: stage.preview ? false : { color: { position: 'bottom' } },
          },
        ],
      });
      await chart.render();
    },
    { height: 560 },
  );

export default mount;
