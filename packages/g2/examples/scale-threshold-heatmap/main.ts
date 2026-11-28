// Salaries cut at thresholds you choose
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const salaries = (await json<number[]>('salary.json')).map((salary) => ({ salary }));
      const draw = (low: number, high: number) => {
        chart.options({
          type: 'cell',
          data: salaries,
          encode: { y: (_: any, i: number) => (i % 5) + 1, x: (_: any, i: number) => ((i / 5) | 0) + 1, color: 'salary' },
          scale: { color: { type: 'threshold', domain: [low, high], range: ['#3b5bdb', '#fcc419', '#e03131'] } },
          style: { stroke: '#000', inset: 2 },
          legend: stage.preview ? false : { color: { length: 400, labelFormatter: '.0s' } },
        });
        return chart.render();
      };
      let low = 30000;
      let high = 80000;
      if (stage.bar) {
        slider(stage.bar, 'first threshold', [5000, 60000, 5000], low, (v) => void draw((low = Math.min(v, high - 5000)), high));
        slider(stage.bar, 'second threshold', [20000, 200000, 5000], high, (v) => void draw(low, (high = Math.max(v, low + 5000))));
      }
      await draw(low, high);
      if (stage.preview) stage.every(1200, (i) => draw(20000 + (i % 3) * 15000, 60000 + (i % 3) * 40000));
    },
  );

export default mount;
