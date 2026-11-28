// Bars ordered by a sort transform whose callback is an Array.sort comparator
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = await csv('alphabet.csv');
      const draw = (descending: boolean) => {
        chart.options({
          type: 'interval',
          data: {
            type: 'inline',
            value: letters,
            transform: [{ type: 'sort', callback: (a: any, b: any) => (descending ? b.frequency - a.frequency : a.frequency - b.frequency) }],
          },
          encode: { x: 'letter', y: 'frequency', color: 'frequency' },
          scale: { color: { palette: 'cool' } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) toggle(stage.bar, 'descending', true, (v) => void draw(v));
      await draw(true);
    },
  );

export default mount;
