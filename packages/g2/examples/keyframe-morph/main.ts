// Bars that become a scatter plot: timingKeyframe morphs one view into the next by key
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const people = await json<{ gender: string; height: number; weight: number }[]>('people.json');

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'timingKeyframe',
        direction: 'alternate',
        iterationCount: 'infinite',
        duration: 1400,
        children: [
          {
            // One bar per gender: its mean weight. `key` names the bar...
            type: 'interval',
            theme: 'classicDark',
            data: people,
            transform: [{ type: 'groupX', y: 'mean' }],
            encode: { x: 'gender', y: 'weight', color: 'gender', key: 'gender' },
            axis: { y: { title: 'mean weight (kg)' } },
          },
          {
            // ...and `groupKey` names the points it splits into: every person of that gender.
            type: 'point',
            theme: 'classicDark',
            data: people,
            encode: { x: 'height', y: 'weight', color: 'gender', groupKey: 'gender', shape: 'point' },
            axis: { x: { title: 'height (cm)' }, y: { title: 'weight (kg)' } },
          },
        ],
      });
      // An infinite keyframe never settles, so its render() promise is not awaited.
      void chart.render();
    },
    { replay: false },
  );

export default mount;
