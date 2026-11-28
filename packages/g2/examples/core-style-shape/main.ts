// The same bars as filled, hollow and other shapes
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 12);
      const shapes = ['rect', 'hollow', 'funnel', 'pyramid'] as const;
      const draw = (shape: (typeof shapes)[number]) => {
        chart.options({
          type: 'interval',
          data: letters,
          encode: { x: 'letter', y: 'frequency', color: 'letter', shape },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'shape', shapes, 'hollow', (v) => void draw(v));
      await draw('hollow');
      if (stage.preview) stage.every(1500, (i) => draw(shapes[i % shapes.length]!));
    },
  );

export default mount;
