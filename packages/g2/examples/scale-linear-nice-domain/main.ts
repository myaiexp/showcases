// Penguin flipper length against body mass with a fixed domainMin and the nice option, which stretches the domain to round tick values
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider, toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const penguins = await csv('penguins.csv');
      const draw = (nice: boolean, min: number) => {
        chart.options({
          type: 'point',
          data: penguins,
          encode: { x: 'flipper_length_mm', y: 'body_mass_g', color: 'species' },
          scale: { x: { type: 'linear', domainMin: min, nice }, y: { type: 'linear', nice } },
          style: { fillOpacity: 0.7 },
          legend: stage.preview ? false : undefined,
        });
        return chart.render();
      };
      let nice = false;
      let min = 150;
      if (stage.bar) {
        toggle(stage.bar, 'nice', nice, (v) => void draw((nice = v), min));
        slider(stage.bar, 'x domainMin', [100, 180, 5], min, (v) => void draw(nice, (min = v)));
      }
      await draw(nice, min);
      if (stage.preview) stage.every(1200, (i) => draw(i % 2 === 0, 150));
    },
  );

export default mount;
