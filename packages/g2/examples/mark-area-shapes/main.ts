// Area shapes and stacking
import { Chart } from '@antv/g2';
import { select } from '../../shared/controls.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rain = ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.'].flatMap((month, i) => [
        { name: 'London', month, rainfall: [18.9, 28.8, 39.3, 81.4, 47, 20.3, 24, 35.6, 55, 40][i] },
        { name: 'Paris', month, rainfall: [14.4, 26.2, 37.5, 120.7, 56.6, 18, 44.2, 61, 20.5, 33][i] },
      ]);
      const shapes = ['area', 'smooth', 'hvh'] as const;
      const draw = (shape: (typeof shapes)[number]) => {
        chart.options({
          type: 'area',
          data: rain,
          encode: { x: 'month', y: 'rainfall', color: 'name', shape },
          transform: [{ type: 'stackY' }],
          style: { fillOpacity: 0.7 },
          axis: { x: { title: false }, y: { title: false } },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'shape', shapes, 'area', (v) => void draw(v));
      await draw(stage.preview ? 'smooth' : 'area');
    },
  );

export default mount;
