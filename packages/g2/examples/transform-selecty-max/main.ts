// Monthly temperatures for two cities with a point and a note on each one's maximum
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const temps = [7, 6.9, 9.5, 14.5, 18.4, 21.5, 25.2, 26.5, 23.3, 18.3, 13.9, 9.6];
      const london = [3.9, 4.2, 5.7, 8.5, 11.9, 15.2, 17, 16.6, 14.2, 10.3, 6.6, 4.8];
      const data = temps.flatMap((temperature, i) => [
        { month: i + 1, city: 'Tokyo', temperature },
        { month: i + 1, city: 'London', temperature: london[i]! },
      ]);

      chart.options({
        type: 'view',
        data,
        paddingRight: 90,
        children: [
          { type: 'line', encode: { x: 'month', y: 'temperature', color: 'city' } },
          {
            type: 'text',
            encode: { x: 'month', y: 'temperature', series: 'city', text: (d: any) => `max ${d.temperature} C` },
            transform: [{ type: 'selectY', selector: 'max' }],
            style: { dy: -12, fill: '#ddd' },
            tooltip: false,
          },
          {
            type: 'point',
            encode: { x: 'month', y: 'temperature', color: 'city', series: 'city' },
            transform: [{ type: 'selectY', selector: 'max' }],
            tooltip: false,
          },
        ],
        axis: { y: { title: 'temperature (C)' } },
      });
      await chart.render();
    },
  );

export default mount;
