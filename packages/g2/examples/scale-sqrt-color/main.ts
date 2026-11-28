// Letter frequencies shaded from blue to green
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
      const letters = await csv('alphabet.csv');
      const draw = (type: 'sqrt' | 'linear') => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'frequency' },
          scale: { color: { type, domain: [0, 0.13], range: ['#1689F1', '#1AC07D'] } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'color scale', ['sqrt', 'linear'] as const, 'sqrt', (v) => void draw(v));
      await draw('sqrt');
      if (stage.preview) stage.every(1300, (i) => draw(i % 2 ? 'linear' : 'sqrt'));
    },
  );

export default mount;
