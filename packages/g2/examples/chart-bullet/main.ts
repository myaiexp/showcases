// Bullet chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [{ title: 'Sales Completion Rate', ranges: 100, measures: 80, target: 85 }];
      chart.options({
        type: 'view',
        coordinate: { transform: [{ type: 'transpose' }] },
        children: [
          {
            type: 'interval',
            data,
            encode: { x: 'title', y: 'ranges', color: '#33405a' },
            style: { maxWidth: 30 },
            axis: { y: { grid: true, gridLineWidth: 2, title: 'Completion Rate (%)' }, x: { title: false } },
          },
          {
            type: 'interval',
            data,
            encode: { x: 'title', y: 'measures', color: '#5b8ff9' },
            style: { maxWidth: 20 },
            labels: [{ text: 'measures', position: 'right', textAlign: 'left', dx: 5, formatter: (d: number) => d + '%' }],
          },
          {
            type: 'point',
            data,
            encode: { x: 'title', y: 'target', shape: 'line', color: '#ffd666', size: 8 },
            tooltip: { items: [{ channel: 'y', name: 'Target Value', valueFormatter: (d: number) => d + '%' }] },
          },
        ],
      });
      await chart.render();
    },
  );

export default mount;
