// Wind over Europe as a vector field: one arrow per grid point, turned and coloured by u/v
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const palettes = ['viridis', 'magma', 'turbo', 'ylGnBu'] as const;

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const rows = await csv('wind.csv'); // longitude, latitude, u, v on a 0.25° grid
    // A card keeps every other grid line each way: a quarter of the arrows, the same field.
    const even = (deg: number) => Math.round(deg * 4) % 2 === 0;
    const data = stage.preview ? rows.filter((d) => even(d.longitude) && even(d.latitude)) : rows;

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (palette: (typeof palettes)[number]) => {
      chart.options({
        type: 'vector',
        data,
        encode: {
          x: 'longitude',
          y: 'latitude',
          // rotate is in degrees; atan2(v, u) is the direction the wind blows towards.
          rotate: ({ u, v }: any) => (Math.atan2(v, u) * 180) / Math.PI,
          size: ({ u, v }: any) => Math.hypot(u, v),
          color: ({ u, v }: any) => Math.hypot(u, v),
        },
        scale: {
          size: { range: stage.preview ? [5, 14] : [6, 20] },
          color: { type: 'sequential', palette },
        },
        axis: stage.preview ? false : { x: { grid: false, title: 'longitude' }, y: { grid: false, title: 'latitude' } },
        legend: stage.preview ? false : { color: { title: 'wind speed' } },
        animate: { enter: { type: 'fadeIn', duration: 1200 } },
      });
      return chart.render();
    };

    if (stage.bar) select(stage.bar, 'palette', palettes, 'viridis', (v) => draw(v));
    await draw('viridis');
  });

export default mount;
