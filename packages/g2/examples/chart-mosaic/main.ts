// Mosaic chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rows: [string, string, number, string][] = [
        ['Phone', 'North', 120, 'Premium'], ['Phone', 'East', 180, 'Premium'], ['Phone', 'South', 150, 'Premium'],
        ['Computer', 'North', 80, 'Mid-range'], ['Computer', 'East', 110, 'Mid-range'], ['Computer', 'South', 95, 'Mid-range'],
        ['Tablet', 'North', 60, 'Mid-range'], ['Tablet', 'East', 85, 'Mid-range'], ['Tablet', 'South', 70, 'Budget'],
        ['Headphone', 'North', 40, 'Budget'], ['Headphone', 'East', 55, 'Budget'], ['Headphone', 'South', 45, 'Budget'],
      ];
      chart.options({
        type: 'cell',
        data: rows.map(([product, region, sales, category]) => ({ product, region, sales, category })),
        encode: { x: 'product', y: 'region', color: 'category', size: 'sales' },
        scale: { color: { palette: 'category10', type: 'ordinal' }, size: { type: 'linear', range: [0.3, 1] } },
        style: { inset: 2 },
        legend: stage.preview ? false : { color: { title: 'Price category', position: 'top' }, size: { title: 'Sales volume', position: 'right' } },
        axis: { x: { title: false, labelAutoRotate: false }, y: { title: false } },
        tooltip: { title: (d: any) => d.product + ' - ' + d.region, items: [{ field: 'sales', name: 'Sales', valueFormatter: (v: number) => v + 'K' }] },
      });
      await chart.render();
    },
  );

export default mount;
