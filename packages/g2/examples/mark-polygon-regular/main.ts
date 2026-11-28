// Polygon mark shapes
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const shapes = ['Triangle', 'Square', 'Pentagon', 'Hexagon', 'Heptagon', 'Octagon'].map((name, k) => {
        const sides = k + 3;
        const pts = Array.from({ length: sides }, (_, i) => {
          const a = (2 * Math.PI * i) / sides - Math.PI / 2;
          return [2 + k * 2 + 0.8 * Math.cos(a), 4 + 0.8 * Math.sin(a)] as [number, number];
        });
        return { name, x: pts.map((p) => p[0]), y: pts.map((p) => p[1]) };
      });
      chart.options({
        type: 'polygon',
        data: shapes,
        encode: { x: 'x', y: 'y', color: 'name' },
        scale: { x: { domain: [0, 14] }, y: { domain: [1, 7] } },
        style: { fillOpacity: 0.8, stroke: '#101418' },
        axis: false,
        legend: stage.preview ? false : { color: { position: 'bottom' } },
      });
      await chart.render();
    },
  );

export default mount;
