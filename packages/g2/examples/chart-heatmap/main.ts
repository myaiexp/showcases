// Heatmap
import { Chart } from '@antv/g2';
import { normal, seeded } from '../../shared/gallery-seeded.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const rng = seeded(9);
      const spots = [[250, 300], [650, 150], [800, 380]] as const;
      const readings = Array.from({ length: 900 }, (_, i) => {
        const [cx, cy] = spots[i % 3] as readonly [number, number];
        return { g: normal(rng, cx, 90), l: normal(rng, cy, 55), tmp: 1 + rng() * 5 };
      });
      chart.options({
        type: 'heatmap',
        data: readings, // g, l, tmp
        encode: { x: 'g', y: 'l', color: 'tmp' },
        style: { gradient: '0.25:rgb(40,60,255) 0.55:rgb(0,220,120) 0.85:yellow 1.0:rgb(255,60,40)', opacity: 0.95 },
        axis: false,
        legend: stage.preview ? false : { color: { length: 280 } },
        tooltip: false,
      });
      await chart.render();
    },
  );

export default mount;
