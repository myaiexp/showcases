// Horsepower against mileage with the y scale squeezed into part of the plot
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
      const draw = (lo: number, hi: number) => {
        chart.options({
          type: 'point',
          data: cars,
          encode: { x: 'Horsepower', y: 'Miles_per_Gallon', color: 'Origin' },
          scale: { y: { type: 'linear', range: [lo, hi] } },
          style: { fillOpacity: 0.7 },
          legend: stage.preview ? false : undefined,
          axis: { x: { title: stage.preview ? false : 'Horsepower' }, y: { title: stage.preview ? false : 'Miles per gallon' } },
        });
        return chart.render();
      };
      // A y scale runs bottom to top, so its default range is [1, 0].
      let lo = 1;
      let hi = 0;
      if (stage.bar) {
        slider(stage.bar, 'range start (bottom)', [0.4, 1, 0.05], lo, (v) => void draw((lo = v), hi));
        slider(stage.bar, 'range end (top)', [0, 0.6, 0.05], hi, (v) => void draw(lo, (hi = v)));
      }
      await draw(lo, hi);
      if (stage.preview) stage.every(1000, (i) => draw(1, i % 2 ? 0 : 0.5));
    },
  );

export default mount;
