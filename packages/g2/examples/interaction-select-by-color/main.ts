// Select every element of one colour: elementSelectByColor on a multi-line chart
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { mountChart } from '../../shared/stage.ts';

const symbols = ['AAPL', 'AMZN', 'GOOG', 'IBM', 'MSFT'];

const mount: Mount = (el, ctx) =>
  mountChart(el, ctx, async (stage) => {
    const data = await csv('indices.csv'); // Symbol, Date, Close

    const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
    chart.options({
      type: 'line',
      data,
      encode: { x: 'Date', y: 'Close', color: 'Symbol' },
      scale: { y: { type: 'log' } },
      axis: { y: { title: false }, x: { title: false } },
      legend: stage.preview ? false : undefined,
      style: { lineWidth: 1.5 },
      state: { selected: { lineWidth: 3 }, unselected: { strokeOpacity: 0.15 } },
      // Clicking a line selects every element sharing its colour: here, the whole series.
      interaction: { elementSelectByColor: { single: true } },
    });
    await chart.render();

    if (stage.preview) {
      stage.every(1100, (i) =>
        chart.emit('element:select', { data: { data: [{ Symbol: symbols[i % symbols.length] }] } }),
      );
    }
  });

export default mount;
