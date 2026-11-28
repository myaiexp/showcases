// Radar chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const metrics = ['Usability', 'Features', 'Camera', 'Benchmark', 'Battery'];
      const a = [80, 90, 80, 70, 90];
      const b = [70, 82, 81, 82, 78];
      chart.options({
        type: 'line',
        coordinate: { type: 'polar' },
        data: metrics.flatMap((performance, i) => [
          { performance, type: 'Phone A', score: a[i] },
          { performance, type: 'Phone B', score: b[i] },
        ]),
        encode: { x: 'performance', y: 'score', color: 'type' },
        scale: { x: { padding: 0.5, align: 0 }, y: { domainMin: 0, domainMax: 100, tickCount: 5, label: false } },
        style: { fillOpacity: 0.4, lineWidth: 2 },
        axis: {
          x: { grid: true, tick: false, gridLineDash: [0, 0] },
          y: {
            tick: false, grid: true, title: false, zIndex: 1, gridLineDash: [0, 0],
            gridAreaFill: (_d: unknown, i: number) => (i % 2 === 1 ? 'rgba(255, 255, 255, 0.05)' : ''),
          },
        },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
