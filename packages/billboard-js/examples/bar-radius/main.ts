// bar.radius: rounded bar ends, in pixels
import bb, { bar } from 'billboard.js';
import { randInts } from '../../shared/data.ts';
import { bbExample } from '../../shared/example.ts';

export default bbExample(import.meta.url, (stage) => {
  const chart = stage.own(
    bb.generate({
      bindto: stage.root,
      data: { type: bar(), columns: [['visits', ...randInts(6, 40, 120, 1)]] },
      bar: { radius: 10, width: { ratio: 0.7 } },
      legend: { show: false },
    }),
  );

  stage.every(2400, (i) => chart.load({ columns: [['visits', ...randInts(6, 40, 120, i + 2)]] }));
  stage.say(stage.preview ? 'bar.radius: 10' : 'bar.radius: 10 rounds the end of every bar by 10 px.');
});
