// Bars in a palette you register under your own name
import { Chart, register } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

// Registration is page-wide and must come before the chart is created, so the palette gets a name nothing else uses.
register('palette.showcasePastel', () => ['#FFB3BA', '#98FF98', '#89CFF0', '#FFF9B1', '#D1A3FF']);

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const letters = (await csv('alphabet.csv')).slice(0, 15);

      chart.options({
        type: 'interval',
        data: letters,
        encode: { x: 'letter', y: 'frequency', color: 'letter' },
        axis: { y: { labelFormatter: '.0%' } },
        scale: { color: { palette: 'showcasePastel' } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
