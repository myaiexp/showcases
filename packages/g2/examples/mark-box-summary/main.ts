// Box mark from summary values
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
        type: 'box',
        data: [
          { x: 'Oceania', y: [1, 9, 16, 22, 24] },
          { x: 'East Europe', y: [1, 5, 8, 12, 16] },
          { x: 'Australia', y: [1, 8, 12, 19, 26] },
          { x: 'South America', y: [2, 8, 12, 21, 28] },
          { x: 'North Africa', y: [1, 8, 14, 18, 24] },
          { x: 'North America', y: [3, 10, 17, 28, 30] },
        ],
        encode: { x: 'x', y: 'y', color: 'x' },
        scale: { x: { paddingInner: 0.6, paddingOuter: 0.3 }, y: { zero: true } },
        style: { stroke: '#e8e8e8' },
        legend: false,
        axis: { x: { title: false, labelAutoRotate: false, labelFontSize: stage.preview ? 7 : 11 } },
      });
      await chart.render();
    },
  );

export default mount;
