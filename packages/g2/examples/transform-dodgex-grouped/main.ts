// Population by age group for the six biggest states, side by side
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const states = await csv('stateages.csv'); // state, age, population
      const draw = (padding: number, reverse: boolean) => {
        chart.options({
          type: 'interval',
          data: states,
          encode: { x: 'state', y: 'population', color: 'age' },
          transform: [{ type: 'sortX', by: 'y', reverse: true, slice: 6 }, { type: 'dodgeX', padding, reverse }],
          axis: { y: { labelFormatter: '~s' } },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      let padding = 0;
      let reverse = false;
      if (stage.bar) {
        slider(stage.bar, 'padding', [0, 0.8, 0.05], padding, (v) => void draw((padding = v), reverse));
        toggle(stage.bar, 'reverse', reverse, (v) => void draw(padding, (reverse = v)));
      }
      await draw(padding, reverse);
      if (stage.preview) stage.every(1300, (i) => draw([0, 0.3, 0.6][i % 3]!, i % 2 === 1));
    },
  );

export default mount;
