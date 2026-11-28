// A line with its y ticks chosen by tickCount, or by a custom tickMethod that returns exactly the values to show
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const prices = await csv('aapl.csv');
      const draw = (tickCount: number, custom: boolean) => {
        chart.options({
          type: 'line',
          data: prices,
          encode: { x: 'date', y: 'close' },
          scale: {
            y: custom
              ? { type: 'linear', domain: [0, 700], tickMethod: () => [0, 100, 600] }
              : { type: 'linear', tickCount },
          },
          style: { lineWidth: 1.5 },
        });
        return chart.render();
      };
      let count = 5;
      if (stage.bar) {
        slider(stage.bar, 'tickCount', [2, 14, 1], count, (v) => void draw((count = v), false));
        toggle(stage.bar, 'tickMethod: 0, 100, 600', false, (v) => void draw(count, v));
      }
      await draw(count, false);
      if (stage.preview) stage.every(1100, (i) => draw(3 + (i % 5) * 2, false));
    },
  );

export default mount;
