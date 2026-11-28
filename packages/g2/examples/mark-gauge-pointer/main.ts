// Gauge mark scale options
import { Chart } from '@antv/g2';
import { slider } from '../../shared/controls.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const draw = (target: number) => {
        chart.options({
          type: 'gauge',
          data: { value: { target, total: 100, name: 'load' } },
          scale: { color: { range: ['#5ad8a6', '#ffd666', '#f5655d'] } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) slider(stage.bar, 'target', [0, 100, 1], 64, (v) => void draw(v));
      await draw(64);
    },
  );

export default mount;
