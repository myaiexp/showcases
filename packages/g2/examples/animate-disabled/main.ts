// The same line drawn three ways: with its default animation, with enter set to false, and with animate false for everything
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
      const prices = await csv('aapl.csv');
      const modes = ['default', 'enter: false', 'animate: false'] as const;
      const draw = async (mode: (typeof modes)[number]) => {
        chart.clear();
        chart.options({
          type: 'line',
          data: prices,
          encode: { x: 'date', y: 'close' },
          animate: mode === 'animate: false' ? false : mode === 'enter: false' ? { enter: false } : { enter: { type: 'pathIn', duration: 1500 } },
        });
        await chart.render();
      };
      if (stage.bar) select(stage.bar, 'animation', modes, 'default', (v) => void draw(v));
      await draw('default');
    },
  );

export default mount;
