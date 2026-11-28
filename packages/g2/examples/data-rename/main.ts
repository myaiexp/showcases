// The CSV's long column names are renamed to short ones by the rename transform, and the encode refers to the new names
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const cars = await csv('cars2.csv');

      chart.options({
        type: 'point',
        data: {
          type: 'inline',
          value: cars,
          transform: [{ type: 'rename', Horsepower: 'hp', Miles_per_Gallon: 'mpg' }],
        },
        encode: { x: 'hp', y: 'mpg', color: 'Origin' },
        style: { fillOpacity: 0.7 },
      });
      await chart.render();
    },
  );

export default mount;
