// LineY threshold lines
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
      const rng = seeded(40);
      let v = 60;
      const series = Array.from({ length: 40 }, (_, i) => ({ i, v: (v += (rng() - 0.48) * 9) }));
      chart.options({
        type: 'view',
        axis: { x: { title: false }, y: { title: false } },
        children: [
          { type: 'line', data: series, encode: { x: 'i', y: 'v' }, style: { stroke: '#5cc8ff', lineWidth: 2 } },
          { type: 'lineY', data: [50, 80, 110], style: { stroke: '#f5655d', lineDash: [4, 4], lineWidth: 1 }, labels: [{ text: (d: number) => 'limit ' + d, position: 'right', fontSize: 10, fill: '#f5655d' }] },
          { type: 'lineX', data: [20], style: { stroke: '#ffd666', lineWidth: 1.5 } },
        ],
      });
      await chart.render();
    },
  );

export default mount;
