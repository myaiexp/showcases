// candlestick values may end with a volume: [open, high, low, close, volume]
import bb, { candlestick } from 'billboard.js';
import { seeded } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const rand = seeded(11);
  let price = 100;
  const candles = Array.from({ length: 10 }, () => {
    const open = price;
    const close = Math.round(open + (rand() - 0.5) * 14);
    price = close;
    return [open, Math.max(open, close) + 4, Math.min(open, close) - 4, close, Math.round(1000 + rand() * 9000)];
  });

  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: candlestick(), columns: [['stock', ...candles]] },
      legend: { show: false },
    }),
  );

  stage.every(1200, (i) => chart.tooltip.show({ index: i % 10 }));
  stage.say(stage.preview ? '[open, high, low, close, volume]' : 'The fifth value is the volume. It stays out of the y range and appears in the tooltip, shown here point by point.');
});
