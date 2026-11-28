// Distribution curve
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
      const rng = seeded(3);
      const samples = Array.from({ length: 1000 }, () => ({ value: normal(rng, 100, 15) }));
      chart.options({
        type: 'line',
        data: {
          value: samples,
          transform: [
            {
              type: 'custom',
              callback: (rows: { value: number }[]) => {
                const values = rows.map((d) => d.value);
                const min = Math.min(...values);
                const width = (Math.max(...values) - min) / 30;
                const bins = Array.from({ length: 30 }, (_, i) => ({ x: min + (i + 0.5) * width, count: 0 }));
                for (const v of values) (bins[Math.min(29, Math.floor((v - min) / width))] as { count: number }).count++;
                return bins.map((b) => ({ x: b.x, y: b.count / values.length, frequency: b.count }));
              },
            },
          ],
        },
        encode: { x: 'x', y: 'y', shape: 'smooth' },
        style: { lineWidth: 3, stroke: '#5cc8ff' },
        axis: { x: { title: 'measured value' }, y: { title: 'frequency density' } },
      });
      await chart.render();
    },
  );

export default mount;
