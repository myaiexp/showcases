// Vector mark field
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [];
      for (let i = 0; i < 14; i++) {
        for (let j = 0; j < 8; j++) {
          const x = (i - 7) / 3;
          const y = (j - 4) / 2;
          data.push({ x: i, y: j, u: -y + 0.4, v: x });
        }
      }
      chart.options({
        type: 'vector',
        data,
        encode: { x: 'x', y: 'y', rotate: ({ u, v }: any) => (Math.atan2(v, u) * 180) / Math.PI, size: ({ u, v }: any) => Math.hypot(u, v), color: ({ u, v }: any) => Math.hypot(u, v) },
        scale: { size: { range: [8, 26] }, color: { type: 'sequential', palette: 'viridis' } },
        style: { arrowSize: 8 },
        axis: { x: { grid: false, title: false }, y: { grid: false, title: false } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
