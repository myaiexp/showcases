// A rose chart that unrolls clockwise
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
      const population = await csv('population.csv');

      await playSpec(stage, chart, (duration) => ({
        type: 'interval',
        data: population,
        encode: { x: 'year', y: 'people', color: 'year' },
        transform: [{ type: 'groupX', y: 'sum' }],
        scale: { y: { type: 'sqrt' }, color: { palette: 'turbo' } },
        coordinate: { type: 'polar' },
        animate: { enter: { type: 'waveIn', duration } },
        axis: { y: false, x: { labelFontSize: stage.preview ? 8 : 12 } },
        legend: false,
      }), 1500);
    },
  );

export default mount;
