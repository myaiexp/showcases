// Canvas candlestick: 80 days of open-high-low-close on one canvas
import bb, { candlestick, canvas } from 'billboard.js/canvas';
import { days, seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(
  import.meta.url,
  (stage) => {
    const n = stage.preview ? 40 : 80;
    const make = (seed: number): number[][] => {
      const rand = seeded(seed);
      let price = 100;
      return Array.from({ length: n }, () => {
        const open = price;
        const close = open + (rand() - 0.48) * 6;
        const high = Math.max(open, close) + rand() * 3;
        const low = Math.min(open, close) - rand() * 3;
        price = close;
        return [open, high, low, close].map((v) => Math.round(v * 100) / 100);
      });
    };
    const chart = stage.own(
      bb.generate({
        bindto: stage.root,
        render: { mode: canvas() },
        data: { x: 'day', columns: [['day', ...days(n, '2026-01-01')], ['price', ...make(3)]], type: candlestick() },
        candlestick: { color: { down: '#e0524d' } },
        axis: { x: { type: 'timeseries', tick: { format: '%b %d', count: stage.preview ? 3 : 6 } } },
        legend: { show: false },
        transition: { duration: 0 },
      }),
    );
    stage.every(2400, (i) => chart.load({ columns: [['price', ...make(10 + i)]] }));
    stage.say('candlestick() on render.mode: canvas()');
  },
  { frame: true },
);
