// Five thousand years of civilizations: one interval per civilization from start to end year
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const data = await csv('world-history.csv'); // civilization, start, end, region, timeline

      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      chart.options({
        type: 'view',
        data,
        // transpose turns x into rows and y into the horizontal year axis.
        coordinate: { transform: [{ type: 'transpose' }] },
        paddingLeft: stage.preview ? 8 : 20,
        children: [
          {
            type: 'interval',
            // y and y1 make each bar span [start, end] instead of [0, value].
            encode: { x: 'civilization', y: 'start', y1: 'end', color: 'region' },
            transform: [{ type: 'sortX', by: 'y' }],
            scale: { x: { padding: 0.25 } },
            axis: { x: false, y: stage.preview ? false : { title: false, labelFormatter: (v: number) => (v < 0 ? `${-v} BC` : `${v}`) } },
            legend: stage.preview ? false : { color: { position: 'bottom' } },
            animate: { enter: { type: 'growInX', duration: 900 } },
          },
          {
            type: 'text',
            encode: { x: 'civilization', y: 'start', text: 'civilization' },
            style: {
              fontSize: stage.preview ? 0 : 10,
              fill: '#e4e4e7',
              textAlign: 'right',
              dx: -4,
              textBaseline: 'middle',
            },
            tooltip: false,
          },
        ],
      });
      await chart.render();
    },
    { height: 620 },
  );

export default mount;
