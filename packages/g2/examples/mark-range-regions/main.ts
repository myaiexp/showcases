// Range mark regions
import { Chart } from '@antv/g2';
import { seeded, normal } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rng = seeded(2);
      const pts = Array.from({ length: 70 }, () => ({ dx: normal(rng, -8, 7), dy: normal(rng, -5, 9), pop: 10 + rng() * 50 }));
      chart.options({
        type: 'view',
        scale: { x: { domain: [-25, 5] }, y: { domain: [-30, 20] } },
        axis: { x: { title: 'change in female rate' }, y: { title: 'change in male rate' } },
        children: [
          { type: 'lineX', data: [0] },
          { type: 'lineY', data: [0] },
          {
            type: 'range',
            data: [
              { x: [-25, 0], y: [-30, 0], region: '1' },
              { x: [-25, 0], y: [0, 20], region: '2' },
              { x: [0, 5], y: [-30, 0], region: '2' },
              { x: [0, 5], y: [0, 20], region: '1' },
            ],
            encode: { x: 'x', y: 'y', color: 'region' },
            scale: { color: { range: ['#a3dda1', '#d8a0c0'], independent: true } },
            style: { fillOpacity: 0.2 },
            legend: false,
          },
          { type: 'point', data: pts, encode: { x: 'dx', y: 'dy', size: 'pop', shape: 'point' }, scale: { size: { range: [3, 12] } }, style: { fill: '#5cc8ff', fillOpacity: 0.6 }, legend: false },
        ],
      });
      await chart.render();
    },
  );

export default mount;
