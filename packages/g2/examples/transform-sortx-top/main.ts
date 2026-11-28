// States ranked by population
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
      const states = await csv('stateages.csv');
      const draw = (reverse: boolean, slice: number) => {
        chart.options({
          type: 'interval',
          data: states,
          encode: { x: 'state', y: 'population', color: 'age' },
          transform: [{ type: 'stackY' }, { type: 'sortX', by: 'y', reverse, slice }],
          axis: { y: { labelFormatter: '~s' } },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      let reverse = true;
      let slice = 10;
      if (stage.bar) {
        toggle(stage.bar, 'reverse', reverse, (v) => void draw((reverse = v), slice));
        slider(stage.bar, 'slice', [3, 30, 1], slice, (v) => void draw(reverse, (slice = v)));
      }
      await draw(reverse, slice);
      if (stage.preview) stage.every(1100, (i) => draw(i % 4 !== 3, [6, 12, 20][i % 3]!));
    },
  );

export default mount;
