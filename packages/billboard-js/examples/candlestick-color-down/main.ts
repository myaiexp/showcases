// candlestick.color.down: the colour of candles that closed lower, per series
import bb, { candlestick } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const candles = (seed: number, base: number): number[][] => {
    const rand = seeded(seed);
    let price = base;
    return Array.from({ length: 8 }, () => {
      const open = price;
      const close = Math.round(open + (rand() - 0.5) * 14);
      price = close;
      return [open, Math.max(open, close) + 3, Math.min(open, close) - 3, close];
    });
  };

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: {
        type: candlestick(),
        columns: [['alpha', ...candles(1, 60)], ['beta', ...candles(2, 120)]],
        colors: { alpha: '#2fc27d', beta: '#4a90ff' },
      },
      candlestick: { color: { down: { alpha: '#ff6b6b', beta: '#ffb454' } } },
      legend: { show: !stage.preview },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['alpha', ...candles(i + 3, 60)], ['beta', ...candles(i + 30, 120)]] }));
  stage.say(stage.preview ? 'candlestick.color.down: { alpha, beta }' : 'data.colors sets the up colour per series; candlestick.color.down sets the down colour per series.');
});
