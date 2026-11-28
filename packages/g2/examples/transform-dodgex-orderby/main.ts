// Grouped bars whose slots inside each group follow a rule
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [
        { Quarter: 'Q1', Dept: 'Sales', Performance: 420 }, { Quarter: 'Q1', Dept: 'Design', Performance: 610 },
        { Quarter: 'Q1', Dept: 'Ops', Performance: 300 }, { Quarter: 'Q2', Dept: 'Sales', Performance: 520 },
        { Quarter: 'Q2', Dept: 'Design', Performance: 280 }, { Quarter: 'Q2', Dept: 'Ops', Performance: 450 },
        { Quarter: 'Q3', Dept: 'Sales', Performance: 350 }, { Quarter: 'Q3', Dept: 'Design', Performance: 480 },
        { Quarter: 'Q3', Dept: 'Ops', Performance: 590 },
      ];
      const orders = ['none', 'value', 'sum', 'series'] as const;
      const draw = (orderBy: (typeof orders)[number]) => {
        chart.options({
          type: 'interval',
          data,
          encode: { x: 'Quarter', y: 'Performance', color: 'Dept' },
          transform: [{ type: 'dodgeX', ...(orderBy === 'none' ? {} : { orderBy }) }],
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'orderBy', orders, 'value', (v) => void draw(v));
      await draw('value');
      if (stage.preview) stage.every(1500, (i) => draw(orders[i % orders.length]!));
    },
  );

export default mount;
