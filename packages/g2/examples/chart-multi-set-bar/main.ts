// Multi-set bar chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rows: Record<string, unknown>[] = [];
      const base: Record<string, number> = { Alpha: 60, Beta: 45, Gamma: 30 };
      ['Q1', 'Q2', 'Q3', 'Q4'].forEach((q, i) => {
        for (const [product, v] of Object.entries(base)) rows.push({ quarter: q, product, revenue: Math.round(v + 14 * Math.sin(i * 1.3 + v) + i * 6) });
      });
      chart.options({
        type: 'interval',
        data: rows,
        encode: { x: 'quarter', y: 'revenue', color: 'product' },
        transform: [{ type: 'dodgeX' }],
        axis: { x: { title: false } },
        legend: stage.preview ? false : { color: { position: 'top' } },
        interaction: { elementHighlight: { background: true } },
      });
      await chart.render();
    },
  );

export default mount;
