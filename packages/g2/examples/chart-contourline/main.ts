// Contour map
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const terrain: { x: number; y: number; elevation: number }[] = [];
      for (let x = 0; x <= 50; x += 2) {
        for (let y = 0; y <= 50; y += 2) {
          const peak1 = 100 * Math.exp(-((x - 15) ** 2 + (y - 15) ** 2) / 200);
          const peak2 = 80 * Math.exp(-((x - 35) ** 2 + (y - 35) ** 2) / 150);
          terrain.push({ x, y, elevation: peak1 + peak2 + 10 });
        }
      }
      chart.options({
        type: 'cell',
        data: terrain,
        encode: { x: 'x', y: 'y', color: 'elevation' },
        style: { stroke: '#222', strokeWidth: 0.5, inset: 0.5 },
        scale: { color: { palette: 'viridis', type: 'sequential' } },
        legend: stage.preview ? false : { color: { length: 300, labelFormatter: (v: number) => Math.round(v) + 'm' } },
        tooltip: { title: 'Elevation', items: [{ field: 'x', name: 'x' }, { field: 'y', name: 'y' }, { field: 'elevation', name: 'Elevation', valueFormatter: (v: number) => Math.round(v) + 'm' }] },
      });
      await chart.render();
    },
  );

export default mount;
