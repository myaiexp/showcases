// A year of Seattle temperatures in a circle: daily min-to-max bars in polar coordinates
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const years = ['2012', '2013', '2014', '2015'] as const;

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const weather = await csv('seattle-weather.csv'); // date, temp_max, temp_min …

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const draw = (year: string) => {
        chart.options({
          type: 'interval',
          data: weather.filter((d) => d.date.getUTCFullYear() === Number(year)),
          // polar wraps x (the 365 days) round the circle; innerRadius leaves a hole in the middle.
          coordinate: { type: 'polar', innerRadius: 0.35 },
          encode: { x: 'date', y: 'temp_min', y1: 'temp_max', color: 'temp_max' },
          scale: {
            y: { domain: [-10, 36] },
            color: { type: 'sequential', palette: 'rdYlBu', domain: [36, -6] },
          },
          style: { lineWidth: 0 },
          axis: { x: false, y: stage.preview ? false : { title: false, labelFormatter: (v: number) => `${v}°` } },
          legend: false,
          animate: { enter: { type: 'scaleInY', duration: 1400 } },
          tooltip: {
            title: (d: any) => d.date.toISOString().slice(0, 10),
            items: [{ channel: 'y', name: 'low' }, { channel: 'y1', name: 'high' }],
          },
        });
        return chart.render();
      };

      if (stage.bar) select(stage.bar, 'year', years, '2015', (v) => draw(v));
      await draw('2015');
    },
    { height: 520 },
  );

export default mount;
