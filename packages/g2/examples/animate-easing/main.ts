// Bars growing with the easing you choose: linear, ease-out, bounce, elastic, spring and the other named curves
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { playSpec } from '../../shared/core-animate.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 10);
      const easings = ['linear', 'ease', 'ease-in', 'ease-out', 'in-out-quad', 'out-bounce', 'out-elastic', 'out-back', 'spring'] as const;
      let easing: (typeof easings)[number] = 'out-bounce';
      const make = (duration: number) =>
        ({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'letter' },
          animate: { enter: { type: 'scaleInY', duration, easing } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        }) as const;
      if (stage.bar) select(stage.bar, 'easing', easings, easing, (v) => void (easing = v));
      await playSpec(stage, chart, make, 1400);
    },
  );

export default mount;
