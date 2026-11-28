// Histogram
import { Chart } from '@antv/g2';
import { csv } from '../../shared/data.ts';
import type { Mount } from '@/types.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const athletes = (await csv('athletes.csv')).filter((d) => d.weight > 0 && d.weight < 140);
      chart.options({
        type: 'rect',
        data: athletes,
        encode: { x: 'weight' },
        transform: [{ type: 'binX', y: 'count', thresholds: 30 }],
        style: { inset: 0.5, fill: '#5b8ff9' },
        axis: { x: { title: 'weight (kg)' }, y: { title: 'athletes' } },
      });
      await chart.render();
    },
  );

export default mount;
