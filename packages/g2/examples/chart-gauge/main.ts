// Gauge chart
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
        type: 'gauge',
        data: { value: { target: 120, total: 400, name: 'score' } },
        legend: false,
      });
      await chart.render();
    },
  );

export default mount;
