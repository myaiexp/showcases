// Bars colored by a field that already holds color names
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'interval',
        data: [
          { genre: 'Sports', sold: 275, color: '#ff6b6b' }, { genre: 'Strategy', sold: 115, color: '#4dabf7' },
          { genre: 'Action', sold: 120, color: '#51cf66' }, { genre: 'Shooter', sold: 350, color: '#ff6b6b' },
          { genre: 'Other', sold: 150, color: '#e9ecef' },
        ],
        encode: { x: 'genre', y: 'sold', color: 'color' },
        scale: { color: { type: 'identity' } },
      });
      await chart.render();
    },
  );

export default mount;
