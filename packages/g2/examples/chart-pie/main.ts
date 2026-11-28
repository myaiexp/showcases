// Pie chart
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
          { browser: 'Chrome', value: 61.04 },
          { browser: 'Safari', value: 15.12 },
          { browser: 'Edge', value: 10.52 },
          { browser: 'Firefox', value: 7.19 },
          { browser: 'Opera', value: 3.15 },
          { browser: 'Samsung Internet', value: 2.98 },
        ],
        encode: { y: 'value', color: 'browser' },
        transform: [{ type: 'stackY' }],
        coordinate: { type: 'theta' },
        legend: { color: { position: 'right', rowPadding: 5 } },
        labels: stage.preview ? [] : [{ text: (d: any) => d.value + '%', position: 'outside', fontSize: 11 }],
      });
      await chart.render();
    },
  );

export default mount;
