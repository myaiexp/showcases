// Beeswarm
import { Chart } from '@antv/g2';
import { seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rng = seeded(6);
      chart.options({
        type: 'beeswarm',
        data: Array.from({ length: 200 }, (_, i) => ({ x: 'G' + ((i % 6) + 1), y: 40 + rng() * 220 })),
        encode: { x: 'x', y: 'y', size: 4, color: 'x' },
        scale: { y: { nice: true, domainMin: 0 } },
        legend: false,
        axis: { x: { title: false }, y: { title: false } },
      });
      await chart.render();
    },
  );

export default mount;
