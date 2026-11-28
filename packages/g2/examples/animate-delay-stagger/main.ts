// Bars that appear one after another
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider, button } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 16);
      const draw = (step: number) => {
        chart.clear();
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'letter', enterDelay: (_: any, i: number) => i * step, enterDuration: 400 },
          animate: { enter: { type: 'scaleInY' } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      let step = 120;
      if (stage.bar) {
        slider(stage.bar, 'delay per bar (ms)', [0, 300, 10], step, (v) => void draw((step = v)));
        button(stage.bar, 'Replay', () => void draw(step));
      }
      await draw(step);
    },
  );

export default mount;
