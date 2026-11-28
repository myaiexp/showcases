// A daily series wound onto a spiral so more than a year fits in a small square
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      // 372 days of a seeded wave, so the same spiral comes back on every draw.
      const data = Array.from({ length: 372 }, (_, i) => ({
        time: new Date(Date.UTC(2024, 0, 1 + i)).toISOString().slice(0, 10),
        value: 50 + 40 * Math.sin(i / 11) * Math.cos(i / 47) + ((i * 7919) % 17),
      }));
      const draw = (turns: number) => {
        chart.options({
          type: 'interval',
          data,
          encode: { x: 'time', y: 'value', color: 'value' },
          coordinate: { type: 'helix', startAngle: 0.5 * Math.PI, endAngle: (turns * 2 + 0.5) * Math.PI },
          scale: { color: { range: ['#1b2a4a', '#1890FF', '#ffffff'] } },
          axis: false,
          legend: false,
        });
        return chart.render();
      };
      let turns = 6;
      if (stage.bar) slider(stage.bar, 'turns', [2, 12, 1], turns, (v) => void draw((turns = v)));
      await draw(turns);
    },
  );

export default mount;
