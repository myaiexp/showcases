// The band scale's domain order set by a compare function: alphabetical, by frequency or reversed, with the bars following it
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { select } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 12);
      const freq = new Map(letters.map((d) => [d.letter, d.frequency as number]));
      const orders = {
        alphabetical: (a: string, b: string) => a.localeCompare(b),
        'by frequency': (a: string, b: string) => freq.get(b)! - freq.get(a)!,
        reversed: (a: string, b: string) => b.localeCompare(a),
      };
      const draw = (name: keyof typeof orders) => {
        chart.options({
          type: 'interval',
          data: [...letters].reverse(),
          encode: { x: 'letter', y: 'frequency', color: 'letter' },
          scale: { x: { type: 'band', compare: orders[name] } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      const names = Object.keys(orders) as (keyof typeof orders)[];
      if (stage.bar) select(stage.bar, 'compare', names, 'by frequency', (v) => void draw(v));
      await draw('by frequency');
      if (stage.preview) stage.every(1500, (i) => draw(names[i % names.length]!));
    },
  );

export default mount;
