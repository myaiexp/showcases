// A conversion funnel of centred bars
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'interval',
        data: [
          { stage: 'Visited', value: 5000 }, { stage: 'Signed up', value: 3200 }, { stage: 'Trial', value: 1800 },
          { stage: 'Paid', value: 900 }, { stage: 'Renewed', value: 420 },
        ],
        encode: { x: 'stage', y: 'value', color: 'stage', shape: 'funnel' },
        transform: [{ type: 'symmetryY' }],
        scale: { x: { padding: 0 } },
        coordinate: { transform: [{ type: 'transpose' }] },
        axis: false,
        labels: [{ text: (d: any) => `${d.stage} ${d.value}`, position: 'inside', fill: '#fff', fontSize: stage.preview ? 10 : 13 }],
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
