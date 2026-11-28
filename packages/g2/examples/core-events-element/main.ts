// Bars that report the datum you click
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { createLog } from '../../shared/core-log.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const data = [
        { genre: 'Sports', sold: 275 },
        { genre: 'Strategy', sold: 115 },
        { genre: 'Action', sold: 120 },
        { genre: 'Shooter', sold: 350 },
        { genre: 'Other', sold: 150 },
      ];
      const log = createLog(stage, 6);
      chart.options({
        type: 'interval',
        data,
        encode: { x: 'genre', y: 'sold', color: 'genre' },
        axis: { x: { animate: false }, y: { animate: false } },
        legend: false,
      });
      chart.on('element:click', (e: any) => log.add(`element:click  ${JSON.stringify(e.data.data)}`));
      chart.on('interval:click', (e: any) => log.add(`interval:click ${e.data.data.genre}`));
      chart.on('plot:click', () => log.add('plot:click'));
      await chart.render();
      // A card cannot be clicked: the same events are emitted by hand.
      if (stage.preview) stage.every(1100, (i) => chart.emit('element:click', { data: { data: data[i % data.length] } }));
    },
  );

export default mount;
