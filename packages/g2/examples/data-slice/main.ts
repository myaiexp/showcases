// Only a window of the stock series is drawn: slice takes start and end indexes, here moved by sliders in the full view
import { Chart } from '@antv/g2';
import type { Mount } from '@/types.ts';
import { csv } from '../../shared/data.ts';
import { slider } from '../../shared/controls.ts';
import { mountChart } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) =>
  mountChart(
    el,
    ctx,
    async (stage) => {
      const chart = stage.own(new Chart({ container: stage.container, autoFit: true, theme: 'classicDark' }));
      const prices = (await csv('stocks.csv')).filter((d) => d.symbol === 'AAPL').map((d) => ({ ...d, date: new Date(d.date) }));
      const draw = (start: number, end: number) => {
        chart.options({
          type: 'line',
          data: { type: 'inline', value: prices, transform: [{ type: 'slice', start, end }] },
          encode: { x: 'date', y: 'price' },
          scale: { x: { domain: [prices[0]!.date, prices[prices.length - 1]!.date] }, y: { domain: [0, 220] } },
          style: { lineWidth: 2 },
        });
        return chart.render();
      };
      let start = 0;
      let end = 60;
      if (stage.bar) {
        slider(stage.bar, 'start', [0, 100, 1], start, (v) => void draw((start = v), end));
        slider(stage.bar, 'end', [20, 120, 1], end, (v) => void draw(start, (end = v)));
      }
      await draw(start, end);
      if (stage.preview) stage.every(700, (i) => draw((i * 6) % 60, 40 + ((i * 6) % 60)));
    },
  );

export default mount;
