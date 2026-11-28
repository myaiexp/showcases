// A chart whose layout boxes you move with sliders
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
      const cars = (await csv('cars2.csv')).filter((d) => d.Horsepower != null && d.Miles_per_Gallon != null);
      const draw = (padding: number, margin: number, inset: number) => {
        chart.options({
          type: 'point',
          data: cars,
          padding,
          margin,
          inset,
          frame: true,
          encode: { x: 'Horsepower', y: 'Miles_per_Gallon', color: 'Origin' },
          style: { fillOpacity: 0.7 },
          legend: false,
        });
        return chart.render();
      };
      let p = stage.preview ? 24 : 50;
      let m = 16;
      let i = 10;
      if (stage.bar) {
        slider(stage.bar, 'padding', [10, 120, 5], p, (v) => void draw((p = v), m, i));
        slider(stage.bar, 'margin', [0, 60, 2], m, (v) => void draw(p, (m = v), i));
        slider(stage.bar, 'inset', [0, 60, 2], i, (v) => void draw(p, m, (i = v)));
      }
      await draw(p, m, i);
      if (stage.preview) stage.every(1200, (k) => draw([12, 24, 36][k % 3]!, 4, [0, 8, 16][k % 3]!));
    },
  );

export default mount;
