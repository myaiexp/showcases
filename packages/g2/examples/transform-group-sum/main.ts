// Several sales rows per year collapsed to one bar each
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
      const draw = (reducer: 'sum' | 'mean' | 'max' | 'min' | 'count') => {
        chart.options({
          type: 'interval',
          data: [
            { year: '2019', sales: 38 }, { year: '2019', sales: 52 }, { year: '2019', sales: 61 },
            { year: '2020', sales: 61 }, { year: '2020', sales: 145 }, { year: '2020', sales: 48 },
            { year: '2021', sales: 48 }, { year: '2021', sales: 38 }, { year: '2021', sales: 21 }, { year: '2021', sales: 70 },
            { year: '2022', sales: 38 }, { year: '2022', sales: 90 },
          ],
          encode: { x: 'year', y: 'sales', color: 'year' },
          transform: [{ type: 'group', channels: ['x'], y: reducer }],
          legend: false,
        });
        return chart.render();
      };
      const reducers = ['sum', 'mean', 'max', 'min', 'count'] as const;
      if (stage.bar) select(stage.bar, 'y reducer', reducers, 'sum', (v) => void draw(v));
      await draw('sum');
      if (stage.preview) stage.every(1100, (i) => draw(reducers[i % reducers.length]!));
    },
  );

export default mount;
