// Bubble chart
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
      const data = (await csv('cars3.csv')).filter((d) => d['power (hp)'] && d['economy (mpg)']);
      chart.options({
        type: 'point',
        data,
        encode: { x: 'power (hp)', y: 'economy (mpg)', size: 'weight (lb)', color: 'cylinders', shape: 'point' },
        scale: { size: { range: stage.preview ? [2, 8] : [3, 16] }, color: { type: 'ordinal' } },
        style: { fillOpacity: 0.35, lineWidth: 1 },
        axis: { x: { title: 'power (hp)' }, y: { title: 'economy (mpg)' } },
        legend: stage.preview ? false : { size: false },
      });
      await chart.render();
    },
  );

export default mount;
