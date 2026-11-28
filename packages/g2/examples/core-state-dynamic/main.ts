// State style values can be functions of the datum: the active bar turns red when it sold above 200 and blue below
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [
        { genre: 'Sports', sold: 275 },
        { genre: 'Strategy', sold: 115 },
        { genre: 'Action', sold: 120 },
        { genre: 'Shooter', sold: 350 },
        { genre: 'Other', sold: 150 },
      ];

      chart.options({
        type: 'interval',
        data,
        encode: { x: 'genre', y: 'sold' },
        style: { fill: '#8899aa' },
        state: { active: { fill: (d: any) => (d.sold > 200 ? '#ff6b6b' : '#4dabf7'), stroke: '#fff', lineWidth: 2 }, inactive: { fillOpacity: 0.35 } },
        interaction: { elementHighlight: true },
      });
      await chart.render();
      stage.every(900, (i) => chart.emit('element:highlight', { data: { data: data[i % data.length] } }));
    },
  );

export default mount;
