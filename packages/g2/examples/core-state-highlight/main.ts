// Hovering a bar styles it with the active state and the others with inactive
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
      const genres = data.map((d) => d.genre);

      chart.options({
        type: 'interval',
        data,
        encode: { x: 'genre', y: 'sold', color: 'genre' },
        state: { active: { fill: '#ff6b6b', stroke: '#fff', lineWidth: 2 }, inactive: { fill: '#555', fillOpacity: 0.5 } },
        interaction: { elementHighlight: true },
        legend: false,
      });
      await chart.render();
      // Cards take no pointer input, so the interaction is driven through the chart's own events.
      if (stage.preview) {
        stage.every(900, (i) => chart.emit('element:highlight', { data: { data: { genre: genres[i % genres.length] } } }));
      }
    },
  );

export default mount;
