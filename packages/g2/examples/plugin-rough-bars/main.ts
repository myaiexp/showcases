// Hand-drawn bars with the rough plugin
import { Chart } from '@antv/g2';
import { Plugin } from '@antv/g-plugin-rough-canvas-renderer';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark', plugins: [new Plugin()] }));
      const months = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.'];
      const profit = [387264, -190000, 220000, -80000, 310000, 140000];
      let sum = 0;
      const rows = months.map((month, i) => {
        const start = sum;
        sum += profit[i] ?? 0;
        return { month, start, end: sum, profit: profit[i] ?? 0 };
      });
      chart.options({
        type: 'interval',
        data: [...rows, { month: 'Total', start: 0, end: sum, profit: sum }],
        encode: { x: 'month', y: ['end', 'start'], color: (d: any) => (d.month === 'Total' ? 'Total' : d.profit > 0 ? 'Increase' : 'Decrease') },
        scale: { color: { domain: ['Increase', 'Decrease', 'Total'], range: ['#5ad8a6', '#f5655d', '#5b8ff9'] } },
        style: { strokeWidth: 2, fillStyle: 'zigzag' },
        axis: { x: { title: false }, y: { labelFormatter: '~s', title: false } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
