// bar.width.max: a pixel cap on a ratio-sized bar
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: bar(), columns: [['orders', ...randInts(4, 30, 100, 1)]] },
      // Four wide slots: a 0.9 ratio alone would give very wide bars; max stops them at 22px.
      bar: { width: { ratio: 0.9, max: 22 } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['orders', ...randInts(4, 30, 100, i + 2)]] }));
  stage.say(stage.preview ? 'bar.width: { ratio: 0.9, max: 22 }' : 'The ratio asks for 90% of each slot, bar.width.max holds the bars at 22 px.');
});
