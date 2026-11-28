// A fixed-size chart resized in place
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
      const chart = stage.own(new Chart({ container: stage.container, width: 360, height: 200, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 14);
      chart.options({
        type: 'interval',
        data: letters,
        encode: { x: 'letter', y: 'frequency', color: 'letter' },
        axis: { y: { labelFormatter: '.0%' } },
        legend: false,
      });
      await chart.render();
      let w = 360;
      let h = 200;
      if (stage.bar) {
        slider(stage.bar, 'width', [200, 700, 20], w, (v) => chart.changeSize((w = v), h));
        slider(stage.bar, 'height', [120, 420, 20], h, (v) => chart.changeSize(w, (h = v)));
      }
      stage.every(1600, (i) => chart.changeSize(stage.preview ? [200, 260, 240, 160][i % 4]! : [360, 560, 460][i % 3]!, stage.preview ? [120, 180, 150][i % 3]! : [200, 320, 260][i % 3]!));
    },
  );

export default mount;
