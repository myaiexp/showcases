// One bar chart declared two ways: a single options object, or the chained calls interval().data().encode().axis()
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 12);
      const ways = ['options()', 'chained calls'] as const;
      const draw = (way: (typeof ways)[number]) => {
        chart.clear();
        if (way === 'options()') {
          chart.options({
            type: 'interval',
            data: letters,
            encode: { x: 'letter', y: 'frequency', color: 'letter' },
            scale: { color: { palette: 'tableau10' } },
            axis: { y: { labelFormatter: '.0%' } },
            legend: false,
          });
        } else {
          chart
            .interval()
            .data(letters)
            .encode('x', 'letter')
            .encode('y', 'frequency')
            .encode('color', 'letter')
            .scale('color', { palette: 'tableau10' })
            .axis('y', { labelFormatter: '.0%' })
            .legend(false);
        }
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'declared with', ways, 'options()', (v) => void draw(v));
      await draw('options()');
      if (stage.preview) stage.every(2400, (i) => draw(ways[i % 2]!));
    },
  );

export default mount;
