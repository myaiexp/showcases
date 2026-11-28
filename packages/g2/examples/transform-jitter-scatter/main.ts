// Cars by cylinder count and origin, two categorical axes where every point would land on the same spot
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const cars = await csv('cars2.csv');
      const draw = (padding: number) => {
        chart.options({
          type: 'point',
          data: cars,
          encode: { x: 'Origin', y: 'Cylinders', color: 'Origin' },
          transform: [{ type: 'jitter', padding }],
          scale: { y: { type: 'point' }, x: { type: 'point' } },
          style: { fillOpacity: 0.7 },
          legend: false,
        });
        return chart.render();
      };
      let p = 0.1;
      if (stage.bar) slider(stage.bar, 'padding', [0, 0.9, 0.05], p, (v) => void draw((p = v)));
      await draw(p);
      if (stage.preview) stage.every(1200, () => draw(0.1));
    },
  );

export default mount;
