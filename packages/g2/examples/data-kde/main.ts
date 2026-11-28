// Iris measurements turned into a density per feature and species
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const species = await json('species.json'); // species, x (measurement), y (value)

      chart.options({
        type: 'density',
        data: { type: 'inline', value: species, transform: [{ type: 'kde', field: 'y', groupBy: ['x', 'species'], size: 20 }] },
        encode: { x: 'x', y: 'y', color: 'species', size: 'size' },
        tooltip: false,
      });
      await chart.render();
    },
  );

export default mount;
