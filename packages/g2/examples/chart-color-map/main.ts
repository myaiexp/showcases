// Colour map
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const sales: Record<string, number[]> = {
        'Product A': [123, 132, 99, 181, 152, 167],
        'Product B': [231, 112, 288, 223, 219, 187],
        'Product C': [145, 178, 133, 141, 109, 255],
      };
      const months = ['January', 'February', 'March', 'April', 'May', 'June'];
      chart.options({
        type: 'cell',
        data: Object.entries(sales).flatMap(([product, v]) => v.map((s, i) => ({ month: months[i], product, sales: s }))),
        encode: { x: 'month', y: 'product', color: 'sales' },
        style: { inset: 1 },
        labels: [{ text: 'sales', fontSize: stage.preview ? 9 : 12, fill: (d: any) => (d.sales > 200 || d.sales < 115 ? '#fff' : '#101418') }],
        scale: { color: { palette: 'rdBu', offset: (t: number) => 1 - t } },
        axis: { x: { title: false, labelAutoRotate: false }, y: { title: false } },
        legend: stage.preview ? false : { color: { position: 'right', flipPage: false } },
      });
      await chart.render();
    },
  );

export default mount;
