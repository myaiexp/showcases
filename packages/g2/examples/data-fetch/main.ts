// Letter frequencies loaded by the fetch connector with format: "csv"
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { text } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      // The docs point fetch at a remote CSV; here the same text is served from a blob: URL.
      const url = URL.createObjectURL(new Blob([await text('alphabet.csv')], { type: 'text/csv' }));
      stage.onCleanup(() => URL.revokeObjectURL(url));

      chart.options({
        type: 'interval',
        data: { type: 'fetch', value: url, format: 'csv', autoType: true },
        encode: { x: 'letter', y: 'frequency', color: 'frequency' },
        scale: { color: { palette: 'viridis' } },
        axis: { y: { labelFormatter: '.0%' } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
