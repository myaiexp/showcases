// Text mark as labels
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
      const data = (await csv('alphabet.csv')).slice(0, 10);
      chart.options({
        type: 'view',
        data,
        encode: { x: 'letter', y: 'frequency' },
        axis: { y: { labelFormatter: '.0%', title: false }, x: { title: false } },
        children: [
          { type: 'interval', style: { fill: '#3a4a6a' } },
          { type: 'text', encode: { text: (d: any) => (d.frequency * 100).toFixed(1) }, style: { dy: -10, textAlign: 'center', fill: '#e8e8e8', fontSize: stage.preview ? 9 : 12 } },
        ],
      });
      await chart.render();
    },
  );

export default mount;
