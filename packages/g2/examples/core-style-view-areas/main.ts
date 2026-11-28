// The four nested areas of a view painted in different colors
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
      const commits = await csv('commits.csv'); // time, count

      chart.options({
        type: 'view',
        inset: 10,
        marginTop: 24,
        marginLeft: 40,
        marginBottom: 10,
        marginRight: 20,
        style: { viewFill: '#4e79a7', plotFill: '#f28e2c', mainFill: '#e15759', contentFill: '#76b7b2' },
        children: [
          {
            type: 'point',
            data: commits,
            encode: { x: (d: any) => d.time.getUTCHours(), y: (d: any) => d.time.getUTCDay(), size: 'count', shape: 'point' },
            transform: [{ type: 'group', size: 'sum' }, { type: 'sortY' }],
            scale: { y: { type: 'point' } },
            style: { shape: 'point', fill: '#59a14f' },
            axis: { x: { title: stage.preview ? false : 'hour', tickCount: 12 }, y: { title: false, grid: true } },
            legend: false,
          },
        ],
      });
      await chart.render();
    },
  );

export default mount;
