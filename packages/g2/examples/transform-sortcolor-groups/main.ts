// Grouped bars whose colors are ordered by their value rather than by name
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { select, toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [
        { Category: 'A', Year: '2022', Value: 30 }, { Category: 'A', Year: '2023', Value: 50 }, { Category: 'A', Year: '2024', Value: 15 },
        { Category: 'B', Year: '2022', Value: 20 }, { Category: 'B', Year: '2023', Value: 40 }, { Category: 'B', Year: '2024', Value: 55 },
        { Category: 'C', Year: '2022', Value: 35 }, { Category: 'C', Year: '2023', Value: 25 }, { Category: 'C', Year: '2024', Value: 45 },
      ];
      const reducers = ['max', 'min', 'sum', 'mean'] as const;
      const draw = (reverse: boolean, reducer: (typeof reducers)[number]) => {
        chart.options({
          type: 'interval',
          data,
          encode: { x: 'Category', y: 'Value', color: 'Year' },
          transform: [{ type: 'sortColor', by: 'y', reverse, reducer }, { type: 'dodgeX' }],
        });
        return chart.render();
      };
      let reverse = true;
      let reducer: (typeof reducers)[number] = 'max';
      if (stage.bar) {
        toggle(stage.bar, 'reverse', reverse, (v) => void draw((reverse = v), reducer));
        select(stage.bar, 'reducer', reducers, reducer, (v) => void draw(reverse, (reducer = v)));
      }
      await draw(reverse, reducer);
      if (stage.preview) stage.every(1300, (i) => draw(i % 2 === 0, reducers[i % 4]!));
    },
  );

export default mount;
