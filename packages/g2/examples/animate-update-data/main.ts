// Bars that move to new values as the data changes, with new ones entering and old ones leaving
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
      const letters = (await csv('alphabet.csv')).slice(0, 10);
      // A seeded shuffle of the values, so each step moves the bars to somewhere new.
      let seed = 11;
      const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const draw = (rows: typeof letters) => {
        chart.options({
          type: 'interval',
          data: rows,
          encode: { x: 'letter', y: 'frequency', color: 'letter', key: 'letter' },
          scale: { y: { domain: [0, 0.2] } },
          animate: { update: { type: 'morphing', duration: 900, easing: 'ease-in-out' } },
          axis: { y: { labelFormatter: '.0%' } },
          legend: false,
        });
        return chart.render();
      };
      await draw(letters);
      stage.every(1500, () => draw(letters.map((d) => ({ ...d, frequency: 0.01 + next() * 0.15 }))));
    },
  );

export default mount;
