// A histogram lying on its side, binning the y channel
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
      const cars = (await csv('cars2.csv')).filter((d) => d.Horsepower != null);

      chart.options({
        type: 'rect',
        data: cars,
        encode: { x: 'Horsepower' },
        transform: [{ type: 'binX', y: 'count', thresholds: 16 }],
        coordinate: { transform: [{ type: 'transpose' }] },
        style: { inset: 1 },
      });
      await chart.render();
    },
  );

export default mount;
