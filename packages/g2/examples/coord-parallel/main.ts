// Every car as one line through parallel axes, one per measurement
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
      const cars = (await csv('cars2.csv')).filter((d) => d.Horsepower != null && d.Miles_per_Gallon != null);
      const dims = ['Cylinders', 'Displacement', 'Weight_in_lbs', 'Horsepower', 'Acceleration', 'Miles_per_Gallon'];
      const keys = dims.map((_, i) => `position${i === 0 ? '' : i}`);

      chart.options({
        type: 'line',
        data: cars,
        coordinate: { type: 'parallel' },
        encode: { position: dims, color: 'Origin', size: 1.01 },
        style: { strokeOpacity: 0.35 },
        scale: Object.fromEntries(keys.map((k) => [k, { nice: true }])),
        axis: Object.fromEntries(keys.map((k) => [k, { zIndex: 1, label: !stage.preview, titleFontSize: 10 }])),
        legend: stage.preview ? false : undefined,
      } as any);
      await chart.render();
    },
  );

export default mount;
