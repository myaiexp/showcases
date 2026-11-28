// One channel fed three ways: a field name, a function of the row, or a constant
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
      const cars = (await csv('cars2.csv')).filter((d) => d.Horsepower != null && d.Miles_per_Gallon != null);
      const forms = ['field', 'function', 'constant'] as const;
      const draw = (form: (typeof forms)[number]) => {
        const color = form === 'field' ? 'Origin' : form === 'function' ? (d: any) => (d.Horsepower > 120 ? 'powerful' : 'modest') : '#4dabf7';
        const size = form === 'field' ? 'Cylinders' : form === 'function' ? (d: any) => d.Weight_in_lbs / 400 : 4;
        chart.options({
          type: 'point',
          data: cars,
          encode: { x: 'Horsepower', y: 'Miles_per_Gallon', color, size },
          scale: { size: { range: [3, 12] } },
          style: { fillOpacity: 0.7 },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      if (stage.bar) select(stage.bar, 'encode form', forms, 'field', (v) => void draw(v));
      await draw('field');
      if (stage.preview) stage.every(1600, (i) => draw(forms[i % 3]!));
    },
  );

export default mount;
