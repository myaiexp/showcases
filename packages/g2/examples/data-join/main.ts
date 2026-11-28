// Orders carry only a region code
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const orders = [
        { code: 1, amount: 420 }, { code: 2, amount: 310 }, { code: 3, amount: 190 },
        { code: 4, amount: 260 }, { code: 9, amount: 120 }, { code: 5, amount: 380 },
      ];
      const regions = [
        { id: 1, region: 'North' }, { id: 2, region: 'South' }, { id: 3, region: 'East' },
        { id: 4, region: 'West' }, { id: 5, region: 'Central' },
      ];

      chart.options({
        type: 'interval',
        data: {
          type: 'inline',
          value: orders,
          transform: [{ type: 'join', join: regions, on: ['code', 'id'], select: ['region'], as: ['regionName'], unknown: 'Unmatched' }],
        },
        encode: { x: 'regionName', y: 'amount', color: 'regionName' },
        legend: false,
        labels: [{ text: 'amount', position: 'outside', fill: '#ddd' }],
      });
      await chart.render();
    },
  );

export default mount;
