// Salaries grouped into three equal-sized classes by a quantile scale: each color covers the same number of cells, however far apart the values are
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const salaries = (await json<number[]>('salary.json')).map((salary) => ({ salary })); // 100 salaries

      chart.options({
        type: 'cell',
        data: salaries,
        encode: { y: (_: any, i: number) => (i % 5) + 1, x: (_: any, i: number) => ((i / 5) | 0) + 1, color: 'salary' },
        scale: { color: { type: 'quantile', range: ['#eeeeee', '#ffc3ce', '#ff0d0d'] } },
        style: { stroke: '#000', inset: 2 },
        animate: { enter: { type: 'fadeIn' } },
        legend: stage.preview ? false : { color: { length: 400, labelFormatter: '.0s' } },
        
      });
      await chart.render();
    },
  );

export default mount;
