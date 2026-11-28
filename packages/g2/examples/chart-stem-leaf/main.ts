// Stem-and-leaf plot
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const scores = [65, 67, 69, 71, 72, 73, 74, 75, 76, 78, 79, 81, 82, 83, 85, 87, 89, 92, 93, 95];
      const stems = [...new Set(scores.map((s) => Math.floor(s / 10)))].sort((a, b) => b - a);
      const cells = stems.flatMap((stem, row) => [
        { x: 0.4, y: row, text: String(stem), kind: 'stem' },
        ...scores.filter((s) => Math.floor(s / 10) === stem).map((s, i) => ({ x: 0.47 + i * 0.04, y: row, text: String(s % 10), kind: 'leaf' })),
      ]);
      chart.options({
        type: 'view',
        scale: { x: { domain: [0, 1], nice: false }, y: { domain: [-0.5, stems.length - 0.5], nice: false } },
        axis: false,
        children: [
          {
            type: 'text',
            data: cells,
            encode: { x: 'x', y: 'y', text: 'text' },
            style: {
              textAlign: 'center',
              textBaseline: 'middle',
              fill: (d: any) => (d.kind === 'stem' ? '#e8e8e8' : '#5cc8ff'),
              fontSize: (d: any) => (d.kind === 'stem' ? 18 : 14),
              fontWeight: (d: any) => (d.kind === 'stem' ? 'bold' : 'normal'),
            },
          },
          { type: 'lineX', data: [0.45], style: { lineWidth: 1, stroke: '#888', strokeOpacity: 0.7 } },
        ],
      });
      await chart.render();
    },
  );

export default mount;
