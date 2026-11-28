// Pie labels pulled out on connector lines: label position spider, surround, outside or inside
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const positions = ['spider', 'surround', 'outside', 'inside'] as const;
type Position = (typeof positions)[number];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = (await csv('alphabet.csv')).sort((a, b) => b.frequency - a.frequency).slice(0, 9);

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (position: Position) => {
      chart.options({
        type: 'interval',
        data,
        coordinate: { type: 'theta', outerRadius: 0.7 },
        transform: [{ type: 'stackY' }],
        encode: { y: 'frequency', color: 'letter' },
        style: { stroke: '#18181b', lineWidth: 1 },
        legend: false,
        labels: [
          {
            position,
            text: (d: any) => `${d.letter} ${(d.frequency * 100).toFixed(1)}%`,
            fontSize: stage.preview ? 8 : 11,
            fill: position === 'inside' ? '#000' : '#e4e4e7',
            // Connector keys style the line from slice to label (spider and surround draw one).
            connectorStroke: '#a1a1aa',
            connectorLineWidth: 1,
            connectorDistance: 4,
          },
        ],
      });
      return chart.render();
    };
    await draw('spider');

    if (stage.bar) select(stage.bar, 'position', positions, 'spider', (v) => draw(v));
    if (stage.preview) stage.every(2200, (i) => draw(positions[i % positions.length]!));
  });

export default mount;
