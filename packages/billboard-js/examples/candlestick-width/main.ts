// candlestick.width: a ratio of the slot, against a fixed pixel width
import bb, { candlestick } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const cells = [stage.pane(), stage.pane()];
  const candles = (seed: number): number[][] => {
    const rand = seeded(seed);
    let price = 100;
    return Array.from({ length: 7 }, () => {
      const open = price;
      const close = Math.round(open + (rand() - 0.5) * 16);
      price = close;
      return [open, Math.max(open, close) + 4, Math.min(open, close) - 4, close];
    });
  };
  const make = (text: string, width: number | { ratio: number; max: number }) =>
    stage.own(
      bb.generate({
        bindto: cells.shift()!,
        title: { text },
        data: { type: candlestick(), columns: [['stock', ...candles(1)]] },
        candlestick: { width },
        legend: { show: false },
      }),
    );
  const charts = [make('width: 6', 6), make('ratio 0.9, max 30', { ratio: 0.9, max: 30 })];

  stage.every(2400, (i) => {
    for (const c of charts) c.load({ columns: [['stock', ...candles(i + 2)]] });
  });
  stage.say(stage.preview ? 'candlestick.width: 6 | { ratio, max }' : 'Left: a fixed 6 px body. Right: 90% of the slot, capped at 30 px.');
});
