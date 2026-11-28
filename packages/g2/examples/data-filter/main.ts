// Only letters that appear more often than the threshold are drawn
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = await csv('alphabet.csv');
      const draw = (min: number) => {
        chart.options({
          type: 'interval',
          data: { type: 'inline', value: letters, transform: [{ type: 'filter', callback: (d: any) => d.frequency > min }] },
          encode: { x: 'letter', y: 'frequency', color: 'letter' },
          scale: { x: { domain: letters.map((d) => d.letter) }, y: { domain: [0, 0.13] } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      if (stage.bar) slider(stage.bar, 'min frequency', [0, 0.1, 0.005], 0.02, (v) => void draw(v));
      await draw(0.02);
    },
  );

export default mount;
