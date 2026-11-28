// RangeY bands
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
      const rng = seeded(14);
      let v = 90;
      const series = Array.from({ length: 48 }, (_, i) => ({ i, v: (v += (rng() - 0.5) * 14) }));
      chart.options({
        type: 'view',
        scale: { y: { domain: [40, 140] } },
        axis: { x: { title: false }, y: { title: false } },
        children: [
          {
            type: 'rangeY',
            data: [{ lo: 40, hi: 70, z: 'low' }, { lo: 70, hi: 110, z: 'normal' }, { lo: 110, hi: 140, z: 'high' }],
            encode: { y: ['lo', 'hi'], color: 'z' },
            scale: { color: { domain: ['low', 'normal', 'high'], range: ['#5b8ff9', '#5ad8a6', '#f5655d'] } },
            style: { fillOpacity: 0.18 },
            legend: stage.preview ? false : undefined,
          },
          { type: 'line', data: series, encode: { x: 'i', y: 'v' }, style: { stroke: '#e8e8e8', lineWidth: 2 } },
        ],
      });
      await chart.render();
    },
  );

export default mount;
