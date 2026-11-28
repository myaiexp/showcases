// Highlight a series from its legend item: legendHighlight on a stacked area chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('unemployment-by-industry.csv');
    const industries = [...new Set(data.map((d) => d.industry as string))];

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'area',
      data,
      encode: { x: 'date', y: 'unemployed', color: 'industry', shape: 'smooth' },
      transform: [{ type: 'stackY' }],
      axis: { y: { labelFormatter: '~s', title: false }, x: { title: false } },
      // legendHighlight works through the legend, so even the card keeps a (one-row) legend.
      legend: stage.preview
        ? { color: { position: 'bottom', maxRows: 1, itemLabelFontSize: 9 } }
        : { color: { position: 'right', maxRows: 14 } },
      state: { inactive: { opacity: 0.15 } },
      // Hovering a legend item makes the matching area active and every other one inactive.
      interaction: { legendHighlight: true },
    });
    await chart.render();

    if (stage.preview) {
      stage.every(900, (i) =>
        chart.emit('legend:highlight', { data: { channel: 'color', value: industries[i % industries.length] } }),
      );
    }
  });

export default mount;
