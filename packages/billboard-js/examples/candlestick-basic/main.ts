// candlestick: each value is [open, high, low, close]
import bb, { candlestick } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const candles = (n: number, seed: number): number[][] => {
    const rand = seeded(seed);
    let price = 100;
    return Array.from({ length: n }, () => {
      const open = price;
      const close = Math.round(open + (rand() - 0.48) * 14);
      const high = Math.max(open, close) + Math.round(rand() * 6);
      const low = Math.min(open, close) - Math.round(rand() * 6);
      price = close;
      return [open, high, low, close];
    });
  };

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: candlestick(), columns: [['stock', ...candles(14, 1)]] },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['stock', ...candles(14, i + 2)]] }));
  stage.say(stage.preview ? 'candlestick: [open, high, low, close]' : "Each point is [open, high, low, close]. A close above the open is drawn as an up candle, below it as a down candle.");
});
