// A histogram of flipper length where each bin is split by species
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
      const penguins = (await csv('penguins.csv')).filter((d) => d.flipper_length_mm != null);

      chart.options({
        type: 'rect',
        data: penguins,
        encode: { x: 'flipper_length_mm', color: 'species' },
        transform: [{ type: 'binX', y: 'count', thresholds: 14 }, { type: 'stackY' }],
        style: { inset: 1 },
        axis: { x: { title: 'flipper length (mm)' }, y: { title: 'penguins' } },
      });
      await chart.render();
    },
  );

export default mount;
