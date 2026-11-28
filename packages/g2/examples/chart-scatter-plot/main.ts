// Scatter plot
import { Chart } from '@antv/g2';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = (await csv('penguins.csv')).filter((d) => d.flipper_length_mm != null && d.body_mass_g != null);
      chart.options({
        type: 'point',
        data,
        encode: { x: 'flipper_length_mm', y: 'body_mass_g', color: 'species', shape: 'point' },
        scale: { x: { zero: false }, y: { zero: false } },
        style: { fillOpacity: 0.55, lineWidth: 1.5 },
        axis: { x: { title: 'flipper length (mm)' }, y: { title: 'body mass (g)' } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
