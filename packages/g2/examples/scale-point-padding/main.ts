// Penguin body mass by species on a point x scale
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
      const penguins = await csv('penguins.csv');
      const draw = (padding: number) => {
        chart.options({
          type: 'point',
          data: penguins,
          encode: { x: 'species', y: 'body_mass_g', color: 'species' },
          transform: [{ type: 'jitterX', padding: 0.4 }],
          scale: { x: { type: 'point', padding } },
          style: { fillOpacity: 0.7 },
          legend: false,
        });
        return chart.render();
      };
      let p = 0.5;
      if (stage.bar) slider(stage.bar, 'padding', [0, 1.5, 0.1], p, (v) => void draw((p = v)));
      await draw(p);
      if (stage.preview) stage.every(1000, (i) => draw([0.1, 0.5, 1, 1.5][i % 4]!));
    },
  );

export default mount;
