// Penguins counted by sex into a single 100% bar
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
      const penguins = (await csv('penguins.csv')).filter((d) => d.sex != null);

      chart.options({
        type: 'interval',
        data: penguins,
        encode: { color: 'sex' },
        transform: [{ type: 'groupColor', y: 'count' }, { type: 'stackY' }, { type: 'normalizeY' }],
        coordinate: { transform: [{ type: 'transpose' }] },
        axis: { y: { labelFormatter: '.0%' } },
        labels: [{ text: 'sex', position: 'inside', fill: '#fff' }],
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
