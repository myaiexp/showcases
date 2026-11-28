// Two layers over the same bars: one colored through encode, the other with a style fill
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
      const letters = (await csv('alphabet.csv')).slice(0, 10);
      const draw = (useStyle: boolean) => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'letter' },
          style: useStyle ? { fill: '#ffa94d' } : {},
          axis: { y: { labelFormatter: '.0%' } },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      if (stage.bar) toggle(stage.bar, 'style.fill', true, (v) => void draw(v));
      await draw(true);
      if (stage.preview) stage.every(1500, (i) => draw(i % 2 === 0));
    },
  );

export default mount;
