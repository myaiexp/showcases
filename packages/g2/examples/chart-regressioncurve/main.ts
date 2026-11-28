// Regression line
import { Chart } from '@antv/g2';
import { regressionLinear } from 'd3-regression';
import { normal, seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rng = seeded(8);
      const points = Array.from({ length: 60 }, () => {
        const x = rng();
        return [x, 1.7 * x + 3 + normal(rng, 0, 0.35)] as [number, number];
      });
      chart.options({
        type: 'view',
        data: points,
        encode: { x: (d: number[]) => d[0], y: (d: number[]) => d[1] },
        scale: { x: { domain: [0, 1] }, y: { domain: [0, 6] } },
        axis: { x: { title: 'independent variable x' }, y: { title: 'dependent variable y' } },
        children: [
          { type: 'point', style: { fillOpacity: 0.75, fill: '#5b8ff9' } },
          {
            type: 'line',
            data: { transform: [{ type: 'custom', callback: regressionLinear() }] },
            style: { stroke: '#5ad8a6', lineWidth: 2 },
            labels: [{ text: 'least squares', selector: 'last', position: 'right', textAlign: 'end', dy: -8 }],
            tooltip: false,
          },
        ],
      });
      await chart.render();
    },
  );

export default mount;
