// Penguin body masses split into bins along x, with y counting the penguins in each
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
      const penguins = await csv('penguins.csv').then((rows) => rows.filter((d) => d.body_mass_g != null));
      const draw = (thresholds: number) => {
        chart.options({
          type: 'rect',
          data: penguins,
          encode: { x: 'body_mass_g' },
          transform: [{ type: 'binX', y: 'count', thresholds }],
          style: { inset: 1 },
          axis: { x: { title: 'body mass (g)' }, y: { title: 'penguins' } },
        });
        return chart.render();
      };
      let n = 12;
      if (stage.bar) slider(stage.bar, 'thresholds', [3, 40, 1], n, (v) => void draw((n = v)));
      await draw(n);
      if (stage.preview) stage.every(1000, (i) => draw([6, 10, 16, 24][i % 4]!));
    },
  );

export default mount;
