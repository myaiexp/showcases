// The academy theme for print-style charts: muted palette and thin strokes on white
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('weather.csv'); // Seattle and New York, 2012–2015

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'academy' }));
    chart.options({
      type: 'view',
      // academy is a light theme; it paints a white view so it reads like a figure in a paper.
      theme: { type: 'academy', view: { viewFill: '#fff' } },
      data,
      children: [
        {
          type: 'line',
          encode: { x: (d: any) => d.date.getUTCMonth() + 1, y: 'temp_max', color: 'location' },
          transform: [{ type: 'groupX', y: 'mean' }],
          style: { lineWidth: 2 },
        },
        {
          type: 'point',
          encode: { x: (d: any) => d.date.getUTCMonth() + 1, y: 'temp_max', color: 'location', shape: 'location' },
          transform: [{ type: 'groupX', y: 'mean' }],
          tooltip: false,
        },
      ],
      axis: { x: { title: 'month' }, y: { title: 'mean daily high (°C)' } },
      legend: stage.preview ? false : { color: { position: 'top' } },
      title: stage.preview ? undefined : { title: 'Monthly mean high temperature, 2012–2015' },
    });
    await chart.render();
  });

export default mount;
