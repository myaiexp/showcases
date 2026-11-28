// A stacked rose that builds up layer by layer
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { json } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const deaths = await json('deaths.json'); // Month, Type, Death

      chart.options({
        type: 'interval',
        data: deaths,
        encode: { x: 'Month', y: 'Death', color: 'Type' },
        transform: [{ type: 'stackY' }, { type: 'stackEnter', groupBy: ['color', 'x'], duration: 2000 }],
        scale: { y: { type: 'sqrt' } },
        coordinate: { type: 'polar' },
        animate: { enter: { type: 'waveIn' } },
        axis: { y: false, x: { labelFontSize: stage.preview ? 8 : 12 } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
