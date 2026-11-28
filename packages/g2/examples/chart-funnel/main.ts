// Funnel chart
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
          { stage: 'Visits', value: 8043 },
          { stage: 'Inquiries', value: 2136 },
          { stage: 'Quotes', value: 908 },
          { stage: 'Negotiations', value: 691 },
          { stage: 'Deals', value: 527 },
        ],
        encode: { x: 'stage', y: 'value', color: 'stage', shape: 'funnel' },
        coordinate: { transform: [{ type: 'transpose' }] },
        transform: [{ type: 'symmetryY' }],
        scale: { color: { palette: 'spectral' } },
        animate: { enter: { type: 'fadeIn' } },
        axis: false,
        labels: [{ text: (d: any) => d.stage + '\n' + d.value, position: 'inside', fontSize: stage.preview ? 9 : 12, transform: [{ type: 'contrastReverse' }] }],
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
