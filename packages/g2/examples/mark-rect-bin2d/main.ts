// Rect mark with binning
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
        type: 'rect',
        data,
        encode: { x: 'flipper_length_mm', y: 'body_mass_g' },
        transform: [{ type: 'bin', color: 'count', thresholdsX: 14, thresholdsY: 14 }],
        scale: { color: { palette: 'viridis' } },
        style: { inset: 0.5 },
        axis: { x: { title: 'flipper length (mm)' }, y: { title: 'body mass (g)' } },
        legend: stage.preview ? false : { color: { title: 'penguins' } },
      });
      await chart.render();
    },
  );

export default mount;
