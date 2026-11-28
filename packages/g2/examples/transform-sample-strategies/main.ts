// Five years of Apple prices reduced to a few hundred points
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select, slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const prices = await csv('aapl.csv'); // 1280 rows
      const strategies = ['lttb', 'median', 'max', 'min', 'first', 'last'] as const;
      const draw = (strategy: (typeof strategies)[number], thresholds: number) => {
        chart.options({
          type: 'line',
          data: prices,
          encode: { x: 'date', y: 'close' },
          transform: [{ type: 'sample', strategy, thresholds }],
          style: { lineWidth: 1.5 },
        });
        return chart.render();
      };
      let strategy: (typeof strategies)[number] = 'lttb';
      let n = 40;
      if (stage.bar) {
        select(stage.bar, 'strategy', strategies, strategy, (v) => void draw((strategy = v), n));
        slider(stage.bar, 'thresholds', [10, 300, 5], n, (v) => void draw(strategy, (n = v)));
      }
      await draw(strategy, n);
      if (stage.preview) stage.every(1300, (i) => draw(strategies[i % strategies.length]!, 30));
    },
  );

export default mount;
