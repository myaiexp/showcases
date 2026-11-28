// Interval shapes
import { Chart } from '@antv/g2';
import { select } from '../../shared/controls.ts';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 8); // letter, frequency
      const shapes = ['rect', 'hollow', 'funnel', 'pyramid'] as const;
      const draw = (shape: (typeof shapes)[number]) => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', shape, color: 'letter' },
          style: { columnWidthRatio: 0.6 },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'shape', shapes, 'rect', (v) => void draw(v));
      await draw(stage.preview ? 'pyramid' : 'rect');
    },
  );

export default mount;
