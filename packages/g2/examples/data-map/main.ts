// Each row gets a new field computed by the map transform: temperature range per day, drawn as columns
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
      const weather = (await csv('seattle-weather.csv')).slice(0, 60);

      chart.options({
        type: 'interval',
        data: {
          type: 'inline',
          value: weather,
          transform: [{ type: 'map', callback: (d: any) => ({ ...d, spread: d.temp_max - d.temp_min }) }],
        },
        encode: { x: 'date', y: 'spread', color: 'spread' },
        scale: { color: { palette: 'plasma' } },
        axis: { y: { title: 'daily range (C)' } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
