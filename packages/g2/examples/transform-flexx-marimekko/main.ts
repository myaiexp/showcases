// Market segments as a Marimekko: flexX makes each market as wide as its total, then stackY and normalizeY stack the segments to full height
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
      const market = await csv('market.csv'); // market, segment, value

      chart.options({
        type: 'interval',
        data: market,
        encode: { x: 'market', y: 'value', color: 'segment' },
        transform: [{ type: 'flexX', reducer: 'sum' }, { type: 'stackY' }, { type: 'normalizeY' }],
        axis: { y: { labelFormatter: '.0%' }, x: { label: !stage.preview, labelTransform: 'rotate(30)' } },
        legend: stage.preview ? false : undefined,
      });
      await chart.render();
    },
  );

export default mount;
