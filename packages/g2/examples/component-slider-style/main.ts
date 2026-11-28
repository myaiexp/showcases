// A slider with a sparkline and styled handles: selection, handle and track keys
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { toggle } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('aapl.csv');

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    const draw = (sparkline: boolean) => {
      chart.options({
        type: 'area',
        data,
        encode: { x: 'date', y: 'close' },
        style: { fill: 'linear-gradient(-90deg, #f4bb5100 0%, #f4bb51aa 100%)' },
        axis: { x: { title: false }, y: { title: false } },
        slider: {
          x: {
            values: [0.6, 0.85],
            labelFormatter: (d: Date) => d.toISOString().slice(0, 7),
            // Keys with a part prefix style that part of the slider.
            selectionFill: '#f4bb51',
            selectionFillOpacity: 0.25,
            trackFill: '#27272a',
            trackFillOpacity: 1,
            handleIconFill: '#f4bb51',
            handleIconStroke: '#18181b',
            handleLabelFill: '#e4e4e7',
            sparklineType: 'line',
            sparklineSmooth: true,
            sparklineLineStroke: '#f4bb51',
            sparklineLineStrokeOpacity: sparkline ? 1 : 0,
          },
        },
      });
      return chart.render();
    };
    await draw(true);

    if (stage.bar) toggle(stage.bar, 'sparkline', true, (v) => draw(v));
    if (stage.preview) {
      const start = Date.UTC(2007, 4, 1);
      const span = 600 * 864e5;
      stage.every(350, (i) => {
        const from = start + ((i * 21 * 864e5) % (1200 * 864e5));
        chart.emit('sliderX:filter', { data: { selection: [[new Date(from), new Date(from + span)], undefined] } });
      });
    }
  });

export default mount;
