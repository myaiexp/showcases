// Trail line with varying width
import { Chart } from '@antv/g2';
import { seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rng = seeded(31);
      let v = 50;
      const data = Array.from({ length: 60 }, (_, i) => {
        const step = (rng() - 0.5) * 12;
        v += step;
        return { i, v, change: Math.abs(step) };
      });
      chart.options({
        type: 'line',
        data,
        encode: { x: 'i', y: 'v', size: 'change', shape: 'trail' },
        scale: { size: { range: [1, 12] } },
        style: { stroke: '#5cc8ff' },
        legend: false,
        axis: { x: { title: false }, y: { title: false } },
      });
      await chart.render();
    },
  );

export default mount;
