// An area chart stacked in a chosen order
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select, toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const jobs = await csv('unemployment-by-industry.csv');
      const orders = ['none', 'value', 'sum', 'series', 'maxIndex'] as const;
      const draw = (orderBy: (typeof orders)[number], reverse: boolean) => {
        chart.options({
          type: 'area',
          data: jobs,
          encode: { x: 'date', y: 'unemployed', color: 'industry' },
          transform: [{ type: 'stackY', ...(orderBy === 'none' ? {} : { orderBy }), reverse }],
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      let order: (typeof orders)[number] = 'maxIndex';
      let reverse = true;
      if (stage.bar) {
        select(stage.bar, 'orderBy', orders, order, (v) => void draw((order = v), reverse));
        toggle(stage.bar, 'reverse', reverse, (v) => void draw(order, (reverse = v)));
      }
      await draw(order, reverse);
      if (stage.preview) stage.every(1500, (i) => draw(orders[i % 5]!, i % 2 === 0));
    },
  );

export default mount;
