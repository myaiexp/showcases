// A narrow x domain on horsepower
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const cars = (await csv('cars2.csv')).filter((d) => d.Horsepower != null && d.Miles_per_Gallon != null);
      const draw = (clamp: boolean) => {
        chart.options({
          type: 'point',
          data: cars,
          encode: { x: 'Horsepower', y: 'Miles_per_Gallon', color: 'Origin' },
          scale: { x: { type: 'linear', domain: [60, 140], clamp } },
          style: { fillOpacity: 0.7 },
          legend: stage.preview ? false : undefined,
          axis: { x: { title: stage.preview ? false : 'Horsepower' }, y: { title: stage.preview ? false : 'Miles per gallon' } },
        });
        return chart.render();
      };
      if (stage.bar) toggle(stage.bar, 'clamp', true, (v) => void draw(v));
      await draw(true);
      if (stage.preview) stage.every(1300, (i) => draw(i % 2 === 0));
    },
  );

export default mount;
