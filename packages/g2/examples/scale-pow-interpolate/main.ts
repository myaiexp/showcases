// The same bars with an interpolate function on the y scale that eases the mapping quadratically, instead of the default straight-line interpolation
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
      const letters = (await csv('alphabet.csv')).slice(0, 12);
      const draw = (eased: boolean) => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'letter' },
          scale: {
            y: {
              type: 'pow',
              exponent: 1,
              domain: [0, 0.13],
              range: [1, 0],
              ...(eased ? { interpolate: (a: number, b: number) => (t: number) => a + (b - a) * t * t } : {}),
            },
          },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) toggle(stage.bar, 'quadratic interpolate', true, (v) => void draw(v));
      await draw(true);
      if (stage.preview) stage.every(1300, (i) => draw(i % 2 === 0));
    },
  );

export default mount;
