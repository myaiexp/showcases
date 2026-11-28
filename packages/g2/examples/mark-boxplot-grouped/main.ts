// Boxplot with groups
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
      const data = (await csv('penguins.csv')).filter((d) => d.body_mass_g != null && d.sex != null);
      chart.options({
        type: 'boxplot',
        data,
        encode: { x: 'species', y: 'body_mass_g', color: 'sex', series: 'sex' },
        scale: { y: { zero: false } },
        style: { boxFillOpacity: 0.4 },
        axis: { x: { title: false }, y: { title: 'body mass (g)' } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
