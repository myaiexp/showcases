// Letter frequencies ranked as horizontal bars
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
      const draw = (transposed: boolean) => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'frequency' },
          transform: [{ type: 'sortX', reverse: true, by: 'y' }],
          coordinate: transposed ? { transform: [{ type: 'transpose' }] } : {},
          scale: { color: { palette: 'viridis' } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) toggle(stage.bar, 'transpose', true, (v) => void draw(v));
      await draw(true);
      if (stage.preview) stage.every(1800, (i) => draw(i % 2 === 0));
    },
  );

export default mount;
