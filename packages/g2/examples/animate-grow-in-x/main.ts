// A bar chart whose whole container grows along x from the left
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { playSpec } from '../../shared/core-animate.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 12);

      await playSpec(stage, chart, (duration) => ({
        type: 'interval',
        data: letters,
        encode: { x: 'letter', y: 'frequency', color: 'letter' },
        animate: { enter: { type: 'growInX', duration } },
        axis: { y: { labelFormatter: '.0%' } },
        legend: false,
      }));
    },
  );

export default mount;
