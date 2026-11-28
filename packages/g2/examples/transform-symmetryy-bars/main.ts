// Plain bars drawn symmetric about the axis instead of from a baseline: stackY puts them in one column and symmetryY centres it, in a transposed coordinate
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
        data: [{ x: 'A', y: 100 }, { x: 'B', y: 200 }, { x: 'C', y: 300 }, { x: 'D', y: 250 }],
        encode: { x: 'x', y: 'y', color: 'x' },
        transform: [{ type: 'stackY' }, { type: 'symmetryY' }],
        scale: { x: { padding: 0.5 } },
        coordinate: { transform: [{ type: 'transpose' }] },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
