// Letter frequency bars on a pow y scale
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = await csv('alphabet.csv');
      const draw = (exponent: number) => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'frequency' },
          scale: { y: { type: 'pow', exponent, nice: true }, color: { palette: 'viridis' } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      let e = 0.5;
      if (stage.bar) slider(stage.bar, 'exponent', [0.2, 3, 0.1], e, (v) => void draw((e = v)));
      await draw(e);
      if (stage.preview) stage.every(900, (i) => draw([0.3, 0.5, 1, 2, 3][i % 5]!));
    },
  );

export default mount;
