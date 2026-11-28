// A pie chart layered over a bar chart: spaceLayer draws both views in the same space
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('alphabet.csv');
    const small = stage.preview;

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'spaceLayer',
      data,
      children: [
        {
          type: 'interval',
          theme: 'classicDark',
          paddingLeft: small ? 30 : 50,
          transform: [{ type: 'sortX', reverse: true, by: 'y' }],
          encode: { x: 'letter', y: 'frequency', color: 'letter' },
          axis: { y: { labelFormatter: '.0%', title: false }, x: { title: false } },
          legend: false,
        },
        {
          // Big padding on the left and bottom shrinks this view into the top-right corner.
          type: 'interval',
          theme: 'classicDark',
          paddingLeft: small ? 150 : 480,
          paddingBottom: small ? 90 : 200,
          coordinate: { type: 'theta' },
          transform: [{ type: 'stackY' }],
          encode: { y: 'frequency', color: 'letter' },
          style: { stroke: '#18181b', lineWidth: 1 },
          legend: false,
        },
      ],
    });
    await chart.render();
  });

export default mount;
