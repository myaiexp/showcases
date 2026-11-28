// Paint the view and plot areas from the theme: viewFill, plotFill and a framed plot
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('aapl.csv');

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'line',
      data,
      encode: { x: 'date', y: 'close' },
      // The view is the whole chart box; the plot is the area inside the axes.
      theme: { type: 'classicDark', view: { viewFill: '#0f172a', plotFill: '#1e293b' } },
      viewStyle: { plotStroke: '#38bdf8', plotLineWidth: 1, plotStrokeOpacity: 0.6 },
      style: { stroke: '#38bdf8', lineWidth: 1.5 },
      axis: {
        x: { title: false, grid: true, gridStroke: '#334155', gridStrokeOpacity: 1 },
        y: { title: 'close ($)', grid: true, gridStroke: '#334155', gridStrokeOpacity: 1 },
      },
      animate: { enter: { type: 'pathIn', duration: 2000 } },
    });
    await chart.render();
  });

export default mount;
