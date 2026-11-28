// Population by age group stacked into one bar per year
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const population = await csv('population.csv'); // year, age, sex, people

      chart.options({
        type: 'interval',
        data: { type: 'inline', value: population, transform: [{ type: 'filter', callback: (d: any) => d.year === 2000 }] },
        encode: { x: 'age', y: 'people', color: (d: any) => (d.sex === 1 ? 'male' : 'female') },
        transform: [{ type: 'groupX', y: 'sum' }, { type: 'stackY' }],
        axis: { y: { labelFormatter: '~s' } },
      });
      await chart.render();
    },
  );

export default mount;
