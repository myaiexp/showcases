// Penguin rows reduced to two measurements by pick, so the point chart only carries the fields it encodes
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
      const penguins = await csv('penguins.csv');

      chart.options({
        type: 'point',
        data: { type: 'inline', value: penguins, transform: [{ type: 'pick', fields: ['culmen_length_mm', 'body_mass_g'] }] },
        encode: { x: 'culmen_length_mm', y: 'body_mass_g' },
        style: { fillOpacity: 0.6 },
        axis: { x: { title: 'culmen length (mm)' }, y: { title: 'body mass (g)' } },
      });
      await chart.render();
    },
  );

export default mount;
