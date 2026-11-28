// Bars that narrow to nothing along x as they leave
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const all = [
        { genre: 'Sports', sold: 275 }, { genre: 'Strategy', sold: 115 }, { genre: 'Action', sold: 120 },
        { genre: 'Shooter', sold: 350 }, { genre: 'Other', sold: 150 }, { genre: 'Puzzle', sold: 90 },
      ];
      // Bars come and go on a timer: the ones that leave play the exit animation.
      const draw = (rows: typeof all) => {
        chart.options({
          type: 'interval',
          data: rows,
          encode: { x: 'genre', y: 'sold', color: 'genre', key: 'genre' },
          scale: { x: { domain: all.map((d) => d.genre) }, y: { domain: [0, 400] }, color: { domain: all.map((d) => d.genre) } },
          animate: { enter: { type: 'fadeIn', duration: 500 }, exit: { type: 'scaleOutX', duration: 700 } },
          legend: false,
        });
        return chart.render();
      };
      await draw(all);
      stage.every(1800, (i) => draw(i % 2 ? all : all.filter((_, k) => k % 2 === 0)));
    },
  );

export default mount;
