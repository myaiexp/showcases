// A color scale whose domain lists only three genres
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const sold = [
        { genre: 'Sports', sold: 275 },
        { genre: 'Strategy', sold: 115 },
        { genre: 'Action', sold: 120 },
        { genre: 'Shooter', sold: 350 },
        { genre: 'Other', sold: 150 },
      ];

      chart.options({
        type: 'interval',
        data: sold,
        encode: { x: 'genre', y: 'sold', color: 'genre' },
        scale: {
          color: { type: 'ordinal', domain: ['Sports', 'Shooter', 'Action'], range: ['#ff7f0e', '#2ca02c', '#4dabf7'], unknown: '#666' },
        },
      });
      await chart.render();
    },
  );

export default mount;
