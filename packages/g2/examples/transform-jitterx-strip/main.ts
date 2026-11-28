// Penguin body mass by species as points jittered sideways inside their column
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
      const penguins = (await csv('penguins.csv')).filter((d) => d.body_mass_g != null);
      // A seeded generator, so the same jitter comes back on every draw.
      const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
      const draw = (padding: number) => {
        chart.options({
          type: 'point',
          data: penguins,
          encode: { x: 'species', y: 'body_mass_g', color: 'species' },
          transform: [{ type: 'sortX' }, { type: 'jitterX', padding, random: seeded(7) }],
          scale: { x: { type: 'point' } },
          style: { fillOpacity: 0.7 },
          legend: false,
        });
        return chart.render();
      };
      let p = 0.3;
      if (stage.bar) slider(stage.bar, 'padding', [0, 0.9, 0.05], p, (v) => void draw((p = v)));
      await draw(p);
    },
  );

export default mount;
