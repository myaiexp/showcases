// A line that draws itself from left to right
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
      const prices = await csv('aapl.csv');

      await playSpec(
        stage,
        chart,
        (duration) => ({
          type: 'line',
          data: prices,
          encode: { x: 'date', y: 'close' },
          style: { lineWidth: 2 },
          animate: { enter: { type: 'pathIn', duration } },
        }),
        2000,
      );
    },
  );

export default mount;
